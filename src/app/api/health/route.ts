import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  getRuntimeEnvironment,
  getServerEnv,
  getStorageEndpointHost,
  isDatabaseConfigured,
  isObjectStorageConfigured,
} from "@/lib/env";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 15;

export async function GET() {
  const env = getServerEnv();
  const environment = getRuntimeEnvironment();
  const databaseConfigured = isDatabaseConfigured();
  const storageConfigured = isObjectStorageConfigured();
  const signingSecretConfigured = Boolean(env.GIFT_ACCESS_TOKEN_SECRET);
  const storageEndpointHost = getStorageEndpointHost();

  let databaseConnected = false;
  let databaseLatencyMs: number | null = null;

  if (databaseConfigured) {
    const start = Date.now();
    try {
      const db = getDb();
      await db.execute(sql`SELECT 1`);
      databaseConnected = true;
      databaseLatencyMs = Date.now() - start;
    } catch {
      databaseConnected = false;
    }
  }

  const isProd = env.NODE_ENV === "production";
  const healthy = isProd
    ? databaseConfigured &&
      databaseConnected &&
      storageConfigured &&
      signingSecretConfigured
    : databaseConfigured
      ? databaseConnected
      : true;

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      environment,
      timestamp: new Date().toISOString(),
      services: {
        database: {
          configured: databaseConfigured,
          connected: databaseConnected,
          latencyMs: databaseLatencyMs,
        },
        objectStorage: {
          configured: storageConfigured,
          bucket: storageConfigured ? env.NEON_STORAGE_BUCKET : null,
          endpointHost: storageEndpointHost,
        },
        security: {
          signingSecretConfigured,
        },
      },
    },
    {
      status: healthy ? 200 : 503,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    },
  );
}
