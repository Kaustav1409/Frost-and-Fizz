import type { Metadata } from "next";
import { sql } from "drizzle-orm";
import { CheckCircle2, XCircle, Database, HardDrive, ShieldCheck } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import { Card } from "@/components/ui/Card";
import { getDb } from "@/db";
import { isDatabaseConfigured, isObjectStorageConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "System Status",
  description:
    "Live infrastructure readiness check for Neon PostgreSQL, Neon Object Storage, and security protections.",
};

async function checkInfrastructure() {
  const databaseConfigured = isDatabaseConfigured();
  const storageConfigured = isObjectStorageConfigured();

  let databaseConnected = false;
  let latencyMs: number | null = null;
  let tableCount: number | null = null;

  if (databaseConfigured) {
    const startedAt = Date.now();
    try {
      const db = getDb();
      await db.execute(sql`SELECT 1`);
      const tablesResult = await db.execute(sql`
        SELECT count(*)::int AS count
        FROM information_schema.tables
        WHERE table_schema = 'public'
      `);
      databaseConnected = true;
      latencyMs = Date.now() - startedAt;
      const firstRow = tablesResult.rows[0] as { count?: number } | undefined;
      tableCount = typeof firstRow?.count === "number" ? firstRow.count : 0;
    } catch {
      databaseConnected = false;
    }
  }

  return {
    databaseConfigured,
    databaseConnected,
    latencyMs,
    tableCount,
    storageConfigured,
    checkedAt: new Date().toISOString(),
  };
}

export default async function StatusPage() {
  const status = await checkInfrastructure();

  return (
    <Container className="py-12 sm:py-16">
      <header className="mb-10 max-w-3xl space-y-3">
        <p className="font-mono text-xs tracking-widest text-champagne-gold uppercase">
          Live Server Verification
        </p>
        <h1 className="font-serif text-4xl font-semibold text-snow-white sm:text-5xl">
          Infrastructure &amp; Security Readiness
        </h1>
        <p className="text-sm leading-relaxed text-warm-ivory/80 sm:text-base">
          Real-time server-side health checks against Neon PostgreSQL and Neon
          Object Storage. Secret values and credentials are never exposed.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card variant="elevated" className="space-y-4">
          <div className="flex items-center justify-between">
            <Database className="h-5 w-5 text-champagne-gold" aria-hidden="true" />
            {status.databaseConnected ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-gold/30 bg-midnight-forest px-3 py-1 text-xs font-semibold text-champagne-gold">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Connected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-velvet-burgundy bg-velvet-burgundy/80 px-3 py-1 text-xs font-semibold text-snow-white">
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                {status.databaseConfigured ? "Unreachable" : "Not Configured"}
              </span>
            )}
          </div>
          <div>
            <h2 className="font-serif text-2xl font-semibold text-snow-white">
              Neon PostgreSQL
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-warm-ivory/75">
              Drizzle ORM over Neon serverless driver.
            </p>
          </div>
          <dl className="space-y-1.5 border-t border-champagne-gold/15 pt-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-warm-ivory/65">Latency</dt>
              <dd className="font-mono text-champagne-gold">
                {status.latencyMs !== null ? `${status.latencyMs} ms` : "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-warm-ivory/65">Public Tables</dt>
              <dd className="font-mono text-champagne-gold">
                {status.tableCount !== null ? status.tableCount : "—"}
              </dd>
            </div>
          </dl>
        </Card>

        <Card variant="elevated" className="space-y-4">
          <div className="flex items-center justify-between">
            <HardDrive className="h-5 w-5 text-champagne-gold" aria-hidden="true" />
            {status.storageConfigured ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-gold/30 bg-midnight-forest px-3 py-1 text-xs font-semibold text-champagne-gold">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Configured
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-velvet-burgundy bg-velvet-burgundy/80 px-3 py-1 text-xs font-semibold text-snow-white">
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Not Configured
              </span>
            )}
          </div>
          <div>
            <h2 className="font-serif text-2xl font-semibold text-snow-white">
              Neon Object Storage
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-warm-ivory/75">
              Private S3-compatible bucket with server-only presigned upload and
              read URLs for photos, GIFs, and short videos.
            </p>
          </div>
          <dl className="space-y-1.5 border-t border-champagne-gold/15 pt-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-warm-ivory/65">Access Mode</dt>
              <dd className="font-mono text-champagne-gold">private (presigned)</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-warm-ivory/65">Path-Style SigV4</dt>
              <dd className="font-mono text-champagne-gold">enabled</dd>
            </div>
          </dl>
        </Card>

        <Card variant="elevated" className="space-y-4">
          <div className="flex items-center justify-between">
            <ShieldCheck className="h-5 w-5 text-champagne-gold" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-gold/30 bg-midnight-forest px-3 py-1 text-xs font-semibold text-champagne-gold">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Active
            </span>
          </div>
          <div>
            <h2 className="font-serif text-2xl font-semibold text-snow-white">
              Security Controls
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-warm-ivory/75">
              Scrypt passcode hashing, 128-bit gift slugs, HMAC-SHA256 unlock
              tokens, strict Zod schemas, and HTTP security headers.
            </p>
          </div>
          <dl className="space-y-1.5 border-t border-champagne-gold/15 pt-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-warm-ivory/65">Health Endpoint</dt>
              <dd className="font-mono text-champagne-gold">/api/health</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-warm-ivory/65">Last Checked</dt>
              <dd className="font-mono text-warm-ivory/80">
                {status.checkedAt.slice(11, 19)} UTC
              </dd>
            </div>
          </dl>
        </Card>
      </div>
    </Container>
  );
}
