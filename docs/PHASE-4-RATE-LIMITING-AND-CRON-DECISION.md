# Phase 4 — Rate Limiting & CRON Cleanup Decision

## Rate Limiting Decision: **Option A for controlled launch / Option B (`0002`) before heavy traffic**
- Existing Neon-backed rate limiter (`src/lib/security/rateLimit.ts`) gracefully falls back to in-memory limiting when `rate_limit_buckets` is absent on Production.
- For **controlled soft launch**, existing safeguards are sufficient.
- Before **heavy public traffic**, apply the prepared idempotent migration `drizzle/0002_rate_limit_buckets_additive.sql` to Production `main` (already verified on Preview `br-small-leaf-bi6cp7f3`, `0` rows).

## CRON & Orphan Cleanup Decision: **Leave disabled until `CRON_SECRET` is configured**
- `GET`/`POST /api/internal/cleanup-media` fails closed with HTTP `503 CRON_NOT_CONFIGURED`, uses `timingSafeEqual`, rate-limits `6/hr`, and defaults to `dryRun=true`.
- Safe to remain disabled at launch; enable later by setting `CRON_SECRET` in Vercel and verifying a `dryRun=true` run first.
