# Phase 6.2 — Production Rollback & Database Safety

- **Active Production Deployment:** `dpl_6rh2YXUUsPqnY5ZAiEnU9cSRtZ5T` (`main` @ `ab1e750`, `READY`, `isRollbackCandidate: true`)
- **Previous Rollback Deployment:** `dpl_BLTqcUsbzj7yFLUirxb3DcGNu8HT` (`main` @ `8e7aff6`, `isRollbackCandidate: true`)
- **Production DB Branch:** `br-green-water-bislohrp`
- **Pre-Migration Snapshot:** `snap-wandering-cake-biow668w` (`pre-new-year-gift-0001-2026-12-26`)
- **Verified Row Counts (unchanged):** `gifts=5`, `gift_keepsake_items=10`, `gift_memories=0`, `gift_access_logs=29`, `media_assets=2`; 5 New Year tables at `0`.
- **Migrations:** `0001_new_year_gift_additive.sql` (applied, additive/idempotent); `0002_rate_limit_buckets_additive.sql` (optional, Preview only).
