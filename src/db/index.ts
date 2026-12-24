import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import { getServerEnv } from "@/lib/env";
import { neonFallbackFetch } from "@/lib/net/dnsFallback";
import { AppError } from "@/lib/utils/errors";

neonConfig.fetchFunction = neonFallbackFetch;

export type Database = NeonHttpDatabase<typeof schema>;

let cachedDb: Database | null = null;

/**
 * Returns the Drizzle ORM instance backed by Neon serverless PostgreSQL.
 * Never falls back to an in-memory or fake database.
 */
export function getDb(): Database {
  if (typeof window !== "undefined") {
    throw new Error("Database access is strictly server-only.");
  }

  if (cachedDb) {
    return cachedDb;
  }

  const { DATABASE_URL } = getServerEnv();
  if (!DATABASE_URL) {
    throw new AppError({
      code: "DATABASE_NOT_CONFIGURED",
      statusCode: 503,
      message: "DATABASE_URL is not configured.",
      publicMessage: "Database connection is not configured in this environment.",
    });
  }

  const sql = neon(DATABASE_URL);
  cachedDb = drizzle(sql, { schema });
  return cachedDb;
}
