# Production Backup and Rollback Plan

- **Snapshot ID:** `snap-wandering-cake-biow668w`
- **Snapshot Name:** `pre-new-year-gift-0001-2026-12-26`
- **Source Branch:** `br-green-water-bislohrp` (Production `main`)
- **Created At:** `2026-12-26T18:22:04Z`
- **Type:** Manual Neon snapshot
- **Vercel Rollback Target:** `dpl_49mAEPtaWjo96ASTB4bxhog2DFbu` (`49c5a52`, `isRollbackCandidate: true`)

## Application Rollback Procedure
If any runtime regression appears after merging PR #1, promote/rollback Vercel Production to `dpl_49mAEPtaWjo96ASTB4bxhog2DFbu`. This immediately restores the previous Production build without touching database rows.

## Database Recovery Procedure
Because `drizzle/0001_new_year_gift_additive.sql` is **strictly additive** (creates 2 new enums, 5 new tables, and 3 new indexes without altering or dropping any existing table), a Vercel rollback does **not** require a database restore. If full DB recovery is ever needed, restore from Neon snapshot `snap-wandering-cake-biow668w` (note: restoring a snapshot would revert any writes made after `2026-12-26T18:22:04Z`).
