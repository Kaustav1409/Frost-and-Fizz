import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { and, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { mediaAssets } from "@/db/schema";
import { checkDistributedRateLimit } from "@/lib/security/rateLimit";
import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_BYTES,
  getStorageClient,
  type MediaKind,
} from "@/lib/storage";
import {
  detectAudioMimeFromBytes,
  detectMediaMimeFromBytes,
} from "@/lib/storage/magicBytes";
import { AppError, toErrorResponse } from "@/lib/utils/errors";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

const UPLOAD_INTENT_TTL_MS = 5 * 60 * 1000; // Matches presigned PUT expiry (5 min)

const completeUploadSchema = z.object({
  assetId: z.string().uuid(),
});

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    const rate = await checkDistributedRateLimit({
      key: `media-complete:${ip}`,
      limit: 30,
      windowMs: 15 * 60 * 1000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "RATE_LIMITED",
            message: "Too many requests. Please wait a few minutes.",
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const body: unknown = await request.json();
    const { assetId } = completeUploadSchema.parse(body);

    const db = getDb();
    const [asset] = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, assetId))
      .limit(1);

    if (!asset) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Upload intent not found." } },
        { status: 404 },
      );
    }

    const { client, bucket } = getStorageClient();
    if (asset.bucket !== bucket) {
      return NextResponse.json(
        {
          error: {
            code: "FORBIDDEN",
            message: "Upload is not valid in this environment.",
          },
        },
        { status: 403 },
      );
    }

    if (asset.giftId !== null) {
      return NextResponse.json(
        {
          error: {
            code: "MEDIA_ALREADY_LINKED",
            message: "This media asset is already attached to a gift.",
          },
        },
        { status: 409 },
      );
    }

    // Idempotent retry: already verified & uploaded.
    if (asset.status === "uploaded") {
      return NextResponse.json(
        {
          assetId: asset.id,
          objectKey: asset.objectKey,
          mimeType: asset.mimeType,
          byteSize: asset.byteSize,
          url: `/api/media/${asset.id}`,
        },
        { status: 200 },
      );
    }

    if (asset.status !== "pending") {
      throw new AppError({
        code: "UPLOAD_FAILED",
        statusCode: 400,
        message: "Upload intent is no longer valid.",
        publicMessage: "This upload could not be verified. Please upload again.",
      });
    }

    if (Date.now() - asset.createdAt.getTime() > UPLOAD_INTENT_TTL_MS) {
      await db
        .update(mediaAssets)
        .set({ status: "failed" })
        .where(and(eq(mediaAssets.id, asset.id), eq(mediaAssets.status, "pending")))
        .catch(() => {});
      return NextResponse.json(
        {
          error: {
            code: "UPLOAD_EXPIRED",
            message: "Upload authorization expired. Please try uploading again.",
          },
        },
        { status: 410 },
      );
    }

    // Independently inspect the uploaded object in private storage.
    let actualSize = 0;
    try {
      const head = await client.send(
        new HeadObjectCommand({ Bucket: bucket, Key: asset.objectKey }),
      );
      actualSize = Number(head.ContentLength ?? 0);
    } catch {
      throw new AppError({
        code: "OBJECT_NOT_FOUND",
        statusCode: 400,
        message: "Uploaded object not found in storage.",
        publicMessage: "The file upload did not complete. Please try again.",
      });
    }

    const mediaKind = asset.mediaKind as MediaKind;
    const maxBytes = MAX_FILE_BYTES[mediaKind];
    if (actualSize <= 0 || actualSize > maxBytes || actualSize !== asset.byteSize) {
      await client
        .send(new DeleteObjectCommand({ Bucket: bucket, Key: asset.objectKey }))
        .catch(() => {});
      await db
        .update(mediaAssets)
        .set({ status: "failed" })
        .where(and(eq(mediaAssets.id, asset.id), eq(mediaAssets.status, "pending")))
        .catch(() => {});
      throw new AppError({
        code: "INVALID_OBJECT_SIZE",
        statusCode: 400,
        message: `Object size mismatch: actual=${actualSize}, expected=${asset.byteSize}.`,
        publicMessage: "Uploaded file size did not match the authorized request.",
      });
    }

    // Fetch leading bytes to validate real binary magic-byte signature.
    const rangeRes = await client.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: asset.objectKey,
        Range: "bytes=0-63",
      }),
    );
    const headerBytes = await rangeRes.Body?.transformToByteArray();
    const detectedMime = headerBytes
      ? mediaKind === "audio"
        ? detectAudioMimeFromBytes(headerBytes)
        : detectMediaMimeFromBytes(headerBytes)
      : null;

    const audioFamilyMatch =
      mediaKind === "audio" &&
      ((detectedMime === "audio/wav" &&
        ["audio/wav", "audio/x-wav", "audio/wave"].includes(asset.mimeType)) ||
        (detectedMime === "audio/mp4" &&
          ["audio/mp4", "audio/x-m4a"].includes(asset.mimeType)));

    if (
      !detectedMime ||
      !ALLOWED_MIME_TYPES[mediaKind].includes(detectedMime) ||
      (detectedMime !== asset.mimeType && !audioFamilyMatch)
    ) {
      await client
        .send(new DeleteObjectCommand({ Bucket: bucket, Key: asset.objectKey }))
        .catch(() => {});
      await db
        .update(mediaAssets)
        .set({ status: "failed" })
        .where(and(eq(mediaAssets.id, asset.id), eq(mediaAssets.status, "pending")))
        .catch(() => {});
      throw new AppError({
        code: "UNSUPPORTED_FILE_CONTENT",
        statusCode: 400,
        message: `Rejected direct upload: detected=${detectedMime ?? "unknown"}, declared=${asset.mimeType}.`,
        publicMessage:
          "The uploaded file content did not match an approved format.",
      });
    }

    const [updated] = await db
      .update(mediaAssets)
      .set({ status: "uploaded" })
      .where(
        and(
          eq(mediaAssets.id, asset.id),
          eq(mediaAssets.bucket, bucket),
          eq(mediaAssets.status, "pending"),
          isNull(mediaAssets.giftId),
        ),
      )
      .returning({
        id: mediaAssets.id,
        objectKey: mediaAssets.objectKey,
        mimeType: mediaAssets.mimeType,
        byteSize: mediaAssets.byteSize,
      });

    if (!updated) {
      throw new AppError({
        code: "UPLOAD_CONFLICT",
        statusCode: 409,
        message: "Upload state changed concurrently.",
        publicMessage: "Upload could not be finalized. Please try again.",
      });
    }

    return NextResponse.json(
      {
        assetId: updated.id,
        objectKey: updated.objectKey,
        mimeType: updated.mimeType,
        byteSize: updated.byteSize,
        url: `/api/media/${updated.id}`,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      },
    );
  } catch (error) {
    return toErrorResponse(error);
  }
}
