# Phase 2 — Security & Privacy Audit

- **Transport & Headers (verified live on Production):** HTTPS, `Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `X-Robots-Tag: noindex, nofollow` on `/g/:path*`.
- **Input Validation & Sanitization:** All New Year API routes use Zod validation + `sanitizeUserText` + Drizzle parameterized queries.
- **Scheduled Reveal Guard:** `GET /api/capsules/[slug]` never exposes capsule content before `revealAt`.
- **Secrets & Env Hygiene:** Zero secrets committed to Git; zero secret values exposed in logs or health endpoints.
- **Known Non-Blocking Risks:**
  - **P2:** `rate_limit_buckets` is not yet migrated to Production `main` (in-memory fallback is active, meaning cross-instance Vercel rate limiting is best-effort until migrated).
  - **P2:** `CRON_SECRET` is not yet configured in Vercel (orphan-media cleanup endpoint fails closed with `503`).
  - **P2:** `NEXT_PUBLIC_LEGAL_*` contact/operator env vars are unconfigured (legal pages transparently display owner-config notes instead of fabricated emails).
  - **P3:** Local `.env.local` still references Production `main` (`ep-twilight-scene-bio8e1zo`); switch locally to `ep-icy-voice-bi9mutdj`.
