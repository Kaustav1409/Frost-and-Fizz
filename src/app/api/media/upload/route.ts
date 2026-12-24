import { PutObjectCommand } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { mediaAssets } from "@/db/schema";
import { checkRateLimit } from "@/lib/security/rateLimit";
import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_BYTES,
  buildSafeObjectKey,
  getStorageClient,
} from "@/lib/storage";
import { detectImageMimeFromBytes } from "@/lib/storage/magicBytes";
import { AppError, toErrorResponse } from "@/lib/utils/errors";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    const rate = checkRateLimit({
      key: `upload:${ip}`,
      limit: 30,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "RATE_LIMITED",
            message: "Too many uploads. Please wait a few minutes.",
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new AppError({
        code: "MISSING_FILE",
        statusCode: 400,
        message: "No file uploaded.",
        publicMessage: "Please select an image file to upload.",
      });
    }

    if (file.size <= 0 || file.size > MAX_FILE_BYTES.photo) {
      throw new AppError({
        code: "FILE_TOO_LARGE",
        statusCode: 400,
        message: `File exceeds ${MAX_FILE_BYTES.photo} bytes.`,
        publicMessage: "Photo must be between 1 byte and 10 MB.",
      });
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    // Validate actual binary magic bytes, not just the client-declared MIME type.
    const detectedMime = detectImageMimeFromBytes(bytes);
    if (!detectedMime || !ALLOWED_MIME_TYPES.photo.includes(detectedMime)) {
      throw new AppError({
        code: "UNSUPPORTED_FILE_CONTENT",
        statusCode: 400,
        message: `Rejected file with detected MIME ${detectedMime ?? "unknown"}.`,
        publicMessage:
          "Only genuine JPG, PNG, and WebP photographs are supported.",
      });
    }

    const { client, bucket } = getStorageClient();
    const objectKey = buildSafeObjectKey({
      mediaKind: "photo",
      mimeType: detectedMime,
    });

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: objectKey,
        Body: Buffer.from(bytes),
        ContentType: detectedMime,
        ContentLength: bytes.byteLength,
        CacheControl: "private, max-age=31536000, immutable",
      }),
    );

    const db = getDb();
    const [asset] = await db
      .insert(mediaAssets)
      .values({
        bucket,
        objectKey,
        mediaKind: "photo",
        mimeType: detectedMime,
        byteSize: bytes.byteLength,
        originalFilename: file.name.slice(0, 200),
        status: "uploaded",
      })
      .returning();

    if (!asset) {
      throw new AppError({
        code: "MEDIA_RECORD_FAILED",
        statusCode: 500,
        message: "Failed to persist media metadata.",
      });
    }

    return NextResponse.json(
      {
        assetId: asset.id,
        objectKey: asset.objectKey,
        mimeType: asset.mimeType,
        byteSize: asset.byteSize,
        url: `/api/media/${asset.id}`,
      },
      { status: 201 },
    );
  } catch (error) {
    return toErrorResponse(error);
  }
}
