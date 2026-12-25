import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { getRuntimeEnvironment, isDatabaseConfigured } from "@/lib/env";

interface BucketEntry {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, BucketEntry>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Sliding/fixed-window in-memory rate limiter (used as unit-test helper and
 * safe fallback when Postgres is unavailable or rate_limit_buckets is not yet created).
 */
export function checkRateLimit(options: {
  key: string;
  limit: number;
  windowMs: number;
}): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(options.key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(options.key, {
      count: 1,
      resetAt: now + options.windowMs,
    });
    return {
      allowed: true,
      remaining: Math.max(0, options.limit - 1),
      retryAfterSeconds: 0,
    };
  }

  if (existing.count >= options.limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((existing.resetAt - now) / 1000),
      ),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, options.limit - existing.count),
    retryAfterSeconds: 0,
  };
}

/**
 * Distributed rate limiter backed by Neon PostgreSQL (zero extra paid services).
 * Uses atomic INSERT ... ON CONFLICT DO UPDATE so counts stay consistent across
 * parallel Vercel serverless instances and survive cold starts.
 *
 * Keys are prefixed with the runtime environment label (preview/production/development)
 * for defense-in-depth isolation. Falls back safely to in-memory limiting if DB
 * is unavailable or the table has not been applied yet.
 */
export async function checkDistributedRateLimit(options: {
  key: string;
  limit: number;
  windowMs: number;
}): Promise<RateLimitResult> {
  if (typeof window !== "undefined") {
    return checkRateLimit(options);
  }

  let envPrefix = "development";
  try {
    envPrefix = getRuntimeEnvironment();
  } catch {
    envPrefix = "development";
  }
  const scopedKey = `${envPrefix}:${options.key}`.slice(0, 240);

  let dbReady = false;
  try {
    dbReady = isDatabaseConfigured();
  } catch {
    dbReady = false;
  }

  if (!dbReady) {
    return checkRateLimit({ ...options, key: scopedKey });
  }

  const now = new Date();
  const resetAt = new Date(now.getTime() + options.windowMs);

  try {
    const db = getDb();
    const res = await db.execute<{ count: number; reset_at: string }>(sql`
      INSERT INTO "public"."rate_limit_buckets" ("key", "count", "reset_at", "updated_at")
      VALUES (${scopedKey}, 1, ${resetAt.toISOString()}::timestamptz, ${now.toISOString()}::timestamptz)
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE
          WHEN "rate_limit_buckets"."reset_at" <= ${now.toISOString()}::timestamptz THEN 1
          ELSE "rate_limit_buckets"."count" + 1
        END,
        "reset_at" = CASE
          WHEN "rate_limit_buckets"."reset_at" <= ${now.toISOString()}::timestamptz THEN ${resetAt.toISOString()}::timestamptz
          ELSE "rate_limit_buckets"."reset_at"
        END,
        "updated_at" = ${now.toISOString()}::timestamptz
      RETURNING "count", "reset_at";
    `);

    const row = Array.isArray(res) ? res[0] : (res as { rows?: Array<{ count: number; reset_at: string }> }).rows?.[0];
    if (!row) {
      return checkRateLimit({ ...options, key: scopedKey });
    }

    const currentCount = Number(row.count ?? 1);
    const bucketResetMs = new Date(row.reset_at).getTime();

    if (currentCount > options.limit) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((bucketResetMs - Date.now()) / 1000),
        ),
      };
    }

    return {
      allowed: true,
      remaining: Math.max(0, options.limit - currentCount),
      retryAfterSeconds: 0,
    };
  } catch {
    // Graceful fallback keeps legitimate users working if table isn't migrated yet
    // or Neon experiences a transient blip.
    return checkRateLimit({ ...options, key: scopedKey });
  }
}

export function resetRateLimitKey(key: string): void {
  buckets.delete(key);
}
