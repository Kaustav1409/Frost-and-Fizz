import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { and, eq, isNull, lt, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { giftMemories, mediaAssets } from "@/db/schema";
import { getRuntimeEnvironment } from "@/lib/env";
import { getStorageClient } from "./client";

export interface OrphanCleanupOptions {
  dryRun?: boolean;
  batchSize?: number;
  pendingMaxAgeHours?: number;
  failedMaxAgeHours?: number;
  unassignedUploadedMaxAgeHours?: number;
}

export interface OrphanCleanupStats {
  dryRun: boolean;
  environment: string;
  bucket: string;
  scanned: number;
  eligible: number;
  deletedDbRows: number;
  deletedStorageObjects: number;
  skippedConcurrent: number;
  storageErrors: number;
  expiredRateLimitBucketsCleaned: number;
  thresholdsHours: {
    pending: number;
    failed: number;
    uploaded: number;
  };
  errors: Array<{ assetId: string; stage: "storage_delete"; code: string }>;
}

const DEFAULT_PENDING_HOURS = 2;
const DEFAULT_FAILED_HOURS = 24;
const DEFAULT_UPLOADED_HOURS = 48;
const DEFAULT_BATCH_SIZE = 50;
const MAX_BATCH_SIZE = 100;

/**
 * Safely identifies and optionally removes ONLY genuinely orphaned media assets:
 * - `gift_id IS NULL` (never touches active, scheduled, published, passcode-protected, or expired gifts)
 * - `bucket === configuredBucket` (never touches another environment's bucket)
 * - Not referenced by any `gift_memories` row
 * - Older than the status-specific retention threshold
 *
 * Defaults to `dryRun: true` so accidental calls never delete data.
 * Uses an atomic DELETE ... RETURNING claim per row to prevent racing concurrent `publishGift`.
 */
export async function runOrphanMediaCleanup(
  options: OrphanCleanupOptions = {},
): Promise<OrphanCleanupStats> {
  const dryRun = options.dryRun !== false;
  const batchSize = Math.max(
    1,
    Math.min(MAX_BATCH_SIZE, options.batchSize ?? DEFAULT_BATCH_SIZE),
  );
  const pendingHours = Math.max(1, options.pendingMaxAgeHours ?? DEFAULT_PENDING_HOURS);
  const failedHours = Math.max(1, options.failedMaxAgeHours ?? DEFAULT_FAILED_HOURS);
  const uploadedHours = Math.max(
    1,
    options.unassignedUploadedMaxAgeHours ?? DEFAULT_UPLOADED_HOURS,
  );

  const environment = getRuntimeEnvironment();
  const { client, bucket } = getStorageClient();
  const db = getDb();

  const now = Date.now();
  const pendingCutoff = new Date(now - pendingHours * 60 * 60 * 1000);
  const failedCutoff = new Date(now - failedHours * 60 * 60 * 1000);
  const uploadedCutoff = new Date(now - uploadedHours * 60 * 60 * 1000);

  const candidates = await db
    .select({
      id: mediaAssets.id,
      bucket: mediaAssets.bucket,
      objectKey: mediaAssets.objectKey,
      status: mediaAssets.status,
      createdAt: mediaAssets.createdAt,
    })
    .from(mediaAssets)
    .where(
      and(
        isNull(mediaAssets.giftId),
        eq(mediaAssets.bucket, bucket),
        or(
          and(
            eq(mediaAssets.status, "pending"),
            lt(mediaAssets.createdAt, pendingCutoff),
          ),
          and(
            eq(mediaAssets.status, "failed"),
            lt(mediaAssets.createdAt, failedCutoff),
          ),
          and(
            eq(mediaAssets.status, "uploaded"),
            lt(mediaAssets.createdAt, uploadedCutoff),
          ),
        ),
        sql`NOT EXISTS (SELECT 1 FROM ${giftMemories} WHERE ${giftMemories.mediaAssetId} = ${mediaAssets.id})`,
        sql`NOT EXISTS (SELECT 1 FROM "public"."gifts" g WHERE g."config_json"->'customization'->>'customMusicAssetId' = ${mediaAssets.id}::text)`,
      ),
    )
    .limit(batchSize);

  const stats: OrphanCleanupStats = {
    dryRun,
    environment,
    bucket,
    scanned: candidates.length,
    eligible: candidates.length,
    deletedDbRows: 0,
    deletedStorageObjects: 0,
    skippedConcurrent: 0,
    storageErrors: 0,
    expiredRateLimitBucketsCleaned: 0,
    thresholdsHours: {
      pending: pendingHours,
      failed: failedHours,
      uploaded: uploadedHours,
    },
    errors: [],
  };

  if (dryRun) {
    return stats;
  }

  for (const candidate of candidates) {
    // Defense-in-depth bucket check
    if (candidate.bucket !== bucket) {
      stats.skippedConcurrent += 1;
      continue;
    }

    // Atomic claim: succeeds ONLY if still unassigned, unreferenced, and in configured bucket
    const [claimed] = await db
      .delete(mediaAssets)
      .where(
        and(
          eq(mediaAssets.id, candidate.id),
          isNull(mediaAssets.giftId),
          eq(mediaAssets.bucket, bucket),
          eq(mediaAssets.status, candidate.status),
          sql`NOT EXISTS (SELECT 1 FROM ${giftMemories} WHERE ${giftMemories.mediaAssetId} = ${mediaAssets.id})`,
          sql`NOT EXISTS (SELECT 1 FROM "public"."gifts" g WHERE g."config_json"->'customization'->>'customMusicAssetId' = ${mediaAssets.id}::text)`,
        ),
      )
      .returning({
        id: mediaAssets.id,
        objectKey: mediaAssets.objectKey,
      });

    if (!claimed) {
      // Concurrently attached to a gift or already removed — skip safely
      stats.skippedConcurrent += 1;
      continue;
    }

    stats.deletedDbRows += 1;

    try {
      await client.send(
        new DeleteObjectCommand({
          Bucket: bucket,
          Key: claimed.objectKey,
        }),
      );
      stats.deletedStorageObjects += 1;
    } catch (err) {
      stats.storageErrors += 1;
      const code =
        err instanceof Error && err.name ? err.name : "STORAGE_DELETE_FAILED";
      stats.errors.push({
        assetId: claimed.id,
        stage: "storage_delete",
        code,
      });
    }
  }

  // Opportunistically prune expired distributed rate-limit buckets (non-fatal if table absent)
  try {
    const pruneRes = await db.execute<{ key: string }>(sql`
      DELETE FROM "public"."rate_limit_buckets"
      WHERE "reset_at" < NOW()
      RETURNING "key";
    `);
    const rows = Array.isArray(pruneRes)
      ? pruneRes
      : ((pruneRes as { rows?: unknown[] }).rows ?? []);
    stats.expiredRateLimitBucketsCleaned = rows.length;
  } catch {
    // Table may not exist on unmigrated branches — ignore safely
  }

  return stats;
}
