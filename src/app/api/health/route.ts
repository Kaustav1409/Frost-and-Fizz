import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { isDatabaseConfigured, isObjectStorageConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const databaseConfigured = isDatabaseConfigured();
  const storageConfigured = isObjectStorageConfigured();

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

  const healthy = databaseConfigured ? databaseConnected : true;

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      services: {
        database: {
          configured: databaseConfigured,
          connected: databaseConnected,
          latencyMs: databaseLatencyMs,
        },
        objectStorage: {
          configured: storageConfigured,
        },
      },
    },
    { status: healthy ? 200 : 503 },
  );
}
