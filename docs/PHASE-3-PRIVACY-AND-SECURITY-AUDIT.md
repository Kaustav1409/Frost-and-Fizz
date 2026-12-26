# Phase 3 — Privacy & Security Audit

- **No Private Leakage:** Verified live on Preview that scheduled Memory Capsules withhold `reflection`, `memories`, `achievements`, and `predictions` until `revealAt`.
- **Moderation Works Atomically:** Verified SQL `CASE WHEN report_count + 1 >= 3 THEN 'flagged'` hides reported wishes from public `GET /api/wish-wall`.
- **Cleanup Endpoint Hardened:** `GET`/`POST /api/internal/cleanup-media` uses `timingSafeEqual`, rate limit (`6/hr`), fails closed with `503` when `CRON_SECRET` is missing, and defaults to `dryRun=true`.
- **Optional Migration Ready:** Added `drizzle/0002_rate_limit_buckets_additive.sql` (NOT executed on Production) to enable cross-instance distributed rate limiting when approved.
- **Headers Confirmed Live:** `Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`.
