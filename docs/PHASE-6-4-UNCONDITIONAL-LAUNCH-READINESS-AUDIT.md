# Phase 6.4 — Unconditional Public Launch Readiness Audit

> **Date:** December 27, 2026  
> **Branch:** `feat/phase-6-4-unconditional-launch-readiness` (from `main` @ `a0692dbeea06178df654cdabf0136bf39ff24123`)  
> **Production URL:** https://frost-and-fizz.vercel.app  
> **Verdict:** **`CONDITIONAL GO`**

---

## 1. Executive Summary
The New Year Gift is technically stable, secure, fast, responsive, and live in Production (`ccb19f6` / `dpl_AZnoHiDpb5nN4p7964AgKg3itkU5`, docs synced at `a0692db`). Zero **P0** or **P1** code defects remain. An **unconditional `GO`** for broad public marketing is held strictly by **owner-supplied legal/contact configuration** (which must never be fabricated) plus two optional operational upgrades for heavier traffic.

## 2. Current Git & Deployment State
- Phase 6.3 docs commit `a0692dbeea06178df654cdabf0136bf39ff24123` confirmed containing only the 6 Phase 6.3 reports and pushed cleanly to `origin/main`.
- Active Production rollback candidate: `dpl_AZnoHiDpb5nN4p7964AgKg3itkU5` (`ccb19f6`, `READY`).
- Live `GET /api/health`: **HTTP 200 OK**, `environment: "production"`, DB connected (`57 ms`), `br-green-water-bislohrp` storage endpoint, `signingSecretConfigured: true`.

## 3. Legal & Support Configuration Readiness (Blocks Unconditional `GO`)
Verified live via Vercel env metadata (keys & scopes only):
- `NEXT_PUBLIC_LEGAL_OPERATOR_NAME` — **Missing** (`/privacy`, `/terms`, `/contact`)
- `NEXT_PUBLIC_LEGAL_JURISDICTION` — **Missing** (`/terms`, `/contact`)
- `NEXT_PUBLIC_SUPPORT_EMAIL` — **Missing** (`/privacy`, `/contact`)
- `NEXT_PUBLIC_ABUSE_EMAIL` — **Missing** (`/contact`)
- No fabricated values appear anywhere; pages display honest owner-configuration notes.

## 4. Rate Limiting & Abuse Prevention Audit
- Code (`src/lib/security/rateLimit.ts`) enforces atomic Neon-backed distributed limiting with graceful in-memory fallback.
- `rate_limit_buckets` is active on **Preview** (`br-small-leaf-bi6cp7f3`), **not yet** on Production (`br-green-water-bislohrp`).
- Dual passcode-unlock rate limits (`5/15m` IP+slug, `25/15m` slug-wide) and gift edit/delete limits (`10/15m`) are live.
- **Recommendation:** Sufficient for controlled launch; apply prepared `drizzle/0002_rate_limit_buckets_additive.sql` (requires owner approval) before heavy public traffic.

## 5. Scheduled Cleanup & Retention Audit
- `GET`/`POST /api/internal/cleanup-media` verified live returning **HTTP `503 CRON_NOT_CONFIGURED`** while `CRON_SECRET` is unset.
- Uses `timingSafeEqual`, rate limit (`6/hr`), and defaults safely to `dryRun=true`.
- Safe to leave disabled until `CRON_SECRET` is configured and verified via `dryRun=true`.

## 6. Security & Privacy Findings
- All sensitive routes enforce `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow` (`gifts/[slug]`, `capsules/[slug]` locked+unlocked, `groups/[code]`, `resolutions/[slug]`).
- `/resolutions` displays explicit link-capability disclosure.
- `GET /api/media/[id]` checks UUID, `published`, expiry (`410`), scheduled reveal (`403`), passcode cookie (`403`), and bucket match (`403`).
- `.env.local` confirmed untracked in Git; zero secrets exposed.

## 7. Production Safety & Rollback Plan
- **Zero** Production migrations executed, **zero** Production env vars altered, **zero** synthetic Production data created.
- Pre-migration Neon snapshot: `snap-wandering-cake-biow668w` on `br-green-water-bislohrp`.
- Vercel rollback target: `dpl_AZnoHiDpb5nN4p7964AgKg3itkU5` (`ccb19f6`).

## 8. Remaining Owner Actions for Unconditional **`GO`**
1. Add `NEXT_PUBLIC_LEGAL_OPERATOR_NAME`, `NEXT_PUBLIC_LEGAL_JURISDICTION`, `NEXT_PUBLIC_SUPPORT_EMAIL`, and `NEXT_PUBLIC_ABUSE_EMAIL` in **Vercel → Environment Variables (Production)**, then redeploy.
2. *(Optional, before heavy traffic)* Approve applying `drizzle/0002_rate_limit_buckets_additive.sql` to Production `main` and configure `CRON_SECRET`.
3. *(Local dev hygiene)* Switch local `.env.local` `DATABASE_URL` to isolated Preview (`ep-icy-voice-bi9mutdj`).
