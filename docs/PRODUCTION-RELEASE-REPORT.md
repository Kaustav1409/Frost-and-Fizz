# Production Release Report — The New Year Gift (2027)

## Release Status: **GO LIVE**

- **Production URL:** https://frost-and-fizz.vercel.app
- **Merged `main` Commit:** `e81ea4f848ad5f780adf617bd5b90d6db8eea704`
- **Release Date:** December 26, 2026
- **Vercel Production Deployment:** `dpl_9VspeGqDPxto141bRk1ToRQPjbmC` (`READY`, `target: "production"`, `isRollbackCandidate: true`)
- **Previous Rollback Target:** `dpl_49mAEPtaWjo96ASTB4bxhog2DFbu` (`49c5a52`)

## Neon Database State
- **Pre-Migration Snapshot:** `snap-wandering-cake-biow668w` (`pre-new-year-gift-0001-2026-12-26`) on `br-green-water-bislohrp`
- **Migration Applied:** `drizzle/0001_new_year_gift_additive.sql` (strictly additive, idempotent, zero destructive operations)
- **Original Data Preserved:** `gifts=5`, `gift_keepsake_items=10`, `gift_memories=0`, `gift_access_logs=29`, `media_assets=2`
- **New Production Tables Verified:** `wish_wall_entries`, `memory_capsules`, `resolutions`, `group_rooms`, `group_room_entries` (all `0` rows initially)
- **Preview Branch (`br-small-leaf-bi6cp7f3`):** Remained strictly isolated throughout.

## Live Production API Verification
- `GET https://frost-and-fizz.vercel.app/api/health` → **HTTP 200 OK** (`environment: "production"`, DB connected in `63ms`, `br-green-water-bislohrp` storage endpoint, `signingSecretConfigured: true`, full HSTS/CSP/X-Frame-Options headers)
- `GET https://frost-and-fizz.vercel.app/api/wish-wall` → **HTTP 200 OK** (`{"entries":[]}`)
- `GET https://frost-and-fizz.vercel.app/api/capsules/cap-nonexistent-check` → **HTTP 404** (`{"error":"Capsule not found."}`)
- `GET https://frost-and-fizz.vercel.app/api/resolutions/res-nonexistent-check` → **HTTP 404** (`{"error":"Resolution board not found."}`)
- `GET https://frost-and-fizz.vercel.app/api/groups/NY27-NOPE` → **HTTP 404** (`{"error":"Room not found."}`)

## Release Documentation Included
- `docs/PRODUCTION-RELEASE-PREFLIGHT.md`
- `docs/PRODUCTION-BACKUP-AND-ROLLBACK.md`
- `docs/PRODUCTION-MIGRATION-RESULT.md`
- `docs/PRODUCTION-RELEASE-REPORT.md`

## Known Follow-Up Items (Non-Blocking)
1. Update local `.env.local` `DATABASE_URL` to point to the isolated Preview endpoint (`ep-icy-voice-bi9mutdj`).
2. Configure `CRON_SECRET` and `NEXT_PUBLIC_LEGAL_*` environment variables when ready for public launch marketing.
3. Optionally migrate `rate_limit_buckets` to Production `main` for cross-instance distributed rate limiting (currently falls back safely to in-memory).
