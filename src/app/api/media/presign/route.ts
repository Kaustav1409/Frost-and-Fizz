import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { mediaAssets } from "@/db/schema";
import { checkDistributedRateLimit } from "@/lib/security/rateLimit";
import {
  createPresignedUploadUrl,
  mediaUploadRequestSchema,
} from "@/lib/storage";
import { AppError, toErrorResponse } from "@/lib/utils/errors";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 15;

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    const rate = await checkDistributedRateLimit({
      key: `upload:${ip}`,
      limit: 30,
      windowMs: 15 * 60 * 1000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "RATE_LIMITED",
            message: "Too many upload requests. Please wait a few minutes.",
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const body: unknown = await request.json();
    // Never allow client-chosen giftId, bucket, or objectKey during sessionless creation.
    const parsed = mediaUploadRequestSchema.parse(body);

    const presigned = await createPresignedUploadUrl({
      mediaKind: parsed.mediaKind,
      mimeType: parsed.mimeType,
      byteSize: parsed.byteSize,
      originalFilename: parsed.originalFilename,
    });

    const db = getDb();
    const [asset] = await db
      .insert(mediaAssets)
      .values({
        giftId: null,
        bucket: presigned.bucket,
        objectKey: presigned.objectKey,
        mediaKind: parsed.mediaKind,
        mimeType: parsed.mimeType,
        byteSize: parsed.byteSize,
        originalFilename: parsed.originalFilename?.slice(0, 200) ?? null,
        status: "pending",
      })
      .returning({
        id: mediaAssets.id,
        mimeType: mediaAssets.mimeType,
        byteSize: mediaAssets.byteSize,
      });

    if (!asset) {
      throw new AppError({
        code: "MEDIA_INTENT_FAILED",
        statusCode: 500,
        message: "Failed to initialize pending upload record.",
      });
    }

    return NextResponse.json(
      {
        assetId: asset.id,
        uploadUrl: presigned.uploadUrl,
        contentType: asset.mimeType,
        byteSize: asset.byteSize,
        expiresInSeconds: presigned.expiresInSeconds,
      },
      {
        status: 201,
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
