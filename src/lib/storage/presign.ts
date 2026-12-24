import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getStorageClient } from "./client";
import {
  buildSafeObjectKey,
  mediaUploadRequestSchema,
  type MediaUploadRequest,
} from "./validation";

const DEFAULT_UPLOAD_TTL_SECONDS = 300; // 5 minutes
const DEFAULT_READ_TTL_SECONDS = 3600; // 1 hour

export interface PresignedUploadResult {
  uploadUrl: string;
  objectKey: string;
  bucket: string;
  expiresInSeconds: number;
}

/**
 * Validates upload metadata and returns a short-lived presigned PUT URL locked
 * to the validated ContentType and ContentLength. Browser never sees S3 credentials.
 */
export async function createPresignedUploadUrl(
  rawInput: MediaUploadRequest,
): Promise<PresignedUploadResult> {
  const input = mediaUploadRequestSchema.parse(rawInput);
  const { client, bucket } = getStorageClient();
  const objectKey = buildSafeObjectKey({
    mediaKind: input.mediaKind,
    mimeType: input.mimeType,
    giftId: input.giftId,
  });

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: objectKey,
    ContentType: input.mimeType,
    ContentLength: input.byteSize,
    CacheControl: "private, max-age=31536000, immutable",
  });

  const uploadUrl = await getSignedUrl(client, command, {
    expiresIn: DEFAULT_UPLOAD_TTL_SECONDS,
  });

  return {
    uploadUrl,
    objectKey,
    bucket,
    expiresInSeconds: DEFAULT_UPLOAD_TTL_SECONDS,
  };
}

/**
 * Generates a time-limited presigned GET URL for serving private gift media
 * only after server-side recipient access checks succeed.
 */
export async function createPresignedReadUrl(
  objectKey: string,
  expiresInSeconds = DEFAULT_READ_TTL_SECONDS,
): Promise<string> {
  const { client, bucket } = getStorageClient();
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: objectKey,
  });
  return getSignedUrl(client, command, { expiresIn: expiresInSeconds });
}
