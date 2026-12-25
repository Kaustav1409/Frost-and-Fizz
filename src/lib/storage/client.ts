import { S3Client } from "@aws-sdk/client-s3";
import { NodeHttpHandler } from "@smithy/node-http-handler";
import { getServerEnv, isObjectStorageConfigured } from "@/lib/env";
import { getNeonHttpsAgent } from "@/lib/net/dnsFallback";
import { AppError } from "@/lib/utils/errors";

let cachedS3Client: S3Client | null = null;

/**
 * Returns a server-only S3Client configured for Neon S3-compatible Object Storage.
 * Neon requires path-style addressing (`forcePathStyle: true`) and SigV4.
 */
export function getStorageClient(): { client: S3Client; bucket: string } {
  if (typeof window !== "undefined") {
    throw new Error("Storage client must only be used on the server.");
  }

  if (!isObjectStorageConfigured()) {
    throw new AppError({
      code: "STORAGE_NOT_CONFIGURED",
      statusCode: 503,
      message: "Neon Object Storage credentials are not configured.",
      publicMessage: "Media storage is not configured in this environment.",
    });
  }

  const env = getServerEnv();

  if (!cachedS3Client) {
    cachedS3Client = new S3Client({
      region: env.AWS_REGION,
      endpoint: env.AWS_ENDPOINT_URL_S3,
      forcePathStyle: true,
      requestHandler: new NodeHttpHandler({
        httpsAgent: getNeonHttpsAgent(),
      }),
      credentials: {
        accessKeyId: env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: env.AWS_SECRET_ACCESS_KEY!,
      },
    });
  }

  return {
    client: cachedS3Client,
    bucket: env.NEON_STORAGE_BUCKET,
  };
}

export function resetStorageClientForTesting(): void {
  cachedS3Client = null;
}
