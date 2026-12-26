# The New Year Gift — Milestone 4: Production Migration Safety & Merge Audit

> **Branch:** `feat/the-new-year-gift` @ `76b901cb75ef673ec7254a12984d6449e253f78e`  
> **Target:** `main` @ `49c5a52d704f7658c92ceeefa77fe7ae8acb7435` (PR #1)  
> **Merge Base:** `facdbfdd71d44c3de56fb4c3c50098491dbc636a`  
> **Audit Date:** December 26, 2026  
> **Production Actions Taken:** **NONE** (no merge, no Production migration, no Production env changes, no Production deployment).

---

## 1. Repository & PR #1 Audit
- `feat/the-new-year-gift` HEAD matches `origin/feat/the-new-year-gift` (`76b901c`).
- `origin/main` contains **1 unique commit**: `49c5a52 Update README.md` (a 2-line rebrand of `README.md` to `# The New Year Gift`). Zero code or Production configuration changes.
- **README Conflict Strategy:** Resolve cleanly by keeping `feat/the-new-year-gift`'s comprehensive `README.md`.
- **Untracked pre-existing files left untouched:** `docs/PHASE-9.2-LAUNCH-READINESS-AUDIT.md`, `docs/PHASE-9.3A-SECRET-ISOLATION-VERIFICATION.md`, `docs/PHASE-9.4A-PRELAUNCH-HARDENING-AUDIT.md`, `public/images/transparent-christmas-garland.png`.

## 2. Production Database Migration SQL Audit
- Checked-in idempotent migration created: **`drizzle/0001_new_year_gift_additive.sql`**.
- **Existing Production (`br-green-water-bislohrp`) tables (read-only verified):**
  `gifts`, `gift_keepsake_items`, `gift_memories`, `gift_access_logs`, `media_assets`.
- **Zero destructive operations:** No `DROP`, no `ALTER` on existing tables, no column renames, no enum removals, no data overwrites.
- **Idempotency:** Safe to run multiple times (`IF NOT EXISTS` on all tables and indexes; `EXCEPTION WHEN duplicate_object THEN NULL` on both enums).
- **Note on `rate_limit_buckets`:** Currently exists on `preview` (`br-small-leaf-bi6cp7f3`) but not yet on Production `main`. Existing code in `src/lib/security/rateLimit.ts` falls back safely to in-memory limiting when absent; optionally add it in a separate approved migration later for cross-instance rate limiting.
- **Execution order requirement:** Apply `0001_new_year_gift_additive.sql` to Production `main` **BEFORE** merging PR #1 so the auto-deployed Production build immediately serves `/api/wish-wall`, `/api/capsules`, `/api/resolutions`, and `/api/groups` with zero `500` errors.

## 3. Backup & Recovery Findings
- `list_snapshots` on Neon project `red-cake-00189401` currently returns **`[]`** (no manual snapshot exists yet).
- **Mandatory pre-migration safeguard:** Before executing `0001_new_year_gift_additive.sql` against Production `main`, create a Neon snapshot or recovery branch (`create_snapshot` on `br-green-water-bislohrp`).
- **Rollback strategy:** Because all objects are strictly additive, rollback consists of rolling back the Vercel deployment to `49c5a52` (`dpl_49mAEPtaWjo96ASTB4bxhog2DFbu`, already marked `isRollbackCandidate: true`). New empty tables can remain harmlessly or be dropped only after verifying zero user rows exist.

## 4. Environment Isolation & Vercel Safety
- **Vercel project:** `frost-and-fizz` (`prj_sEF8BeLACpeZUzPN2AQvc3Cw0qBI`).
- **Latest Preview (`76b901c`):** `dpl_4TDRbtkMmL2YLB2nwbsG1uik5U7u` — **`READY`**, `target: null`, SSO-protected, URL `https://frost-and-fizz-dz0rdjfxm-kaustav1409s-projects.vercel.app`.
- **Live Preview `/api/health` verified:** HTTP `200 OK`, `environment: "preview"`, `database.connected: true`, `objectStorage.endpointHost: "br-small-leaf-bi6cp7f3.storage.c-5.ap-southeast-1.aws.neon.tech"`, `signingSecretConfigured: true`.
- **Merge behavior:** Merging PR #1 into `main` **will automatically trigger a Production deployment** to `frost-and-fizz.vercel.app`.
- **Local `.env.local` risk (High — Owner Action):** Local `.env.local` still references Production `main` (`ep-twilight-scene-bio8e1zo`). Update locally to `ep-icy-voice-bi9mutdj` (`preview`) for safe local writes.

## 5. GitHub `main` Branch Protection Recommendations
For a solo-maintainer workflow:
1. Block force pushes (`allow_force_pushes: false`).
2. Block branch deletion (`allow_deletions: false`).
3. Require passing status checks (`Vercel Preview` + CI checks) before merging.
4. Keep required PR reviews at `0` (or optional) so solo maintenance and urgent hotfixes aren't blocked.

## 6. Exact Merge & Launch Sequence (Requires Owner Approval)
1. Create a Neon snapshot of Production `main` (`br-green-water-bislohrp`).
2. Apply `drizzle/0001_new_year_gift_additive.sql` to Production `main` (one statement per call if via Neon MCP).
3. Verify all 5 new tables exist in Production `main` via `get_database_tables`.
4. Resolve `README.md` conflict on PR #1 by keeping `feat/the-new-year-gift`'s version.
5. Merge PR #1 into `main` (triggers automatic Vercel Production deploy).
6. Probe `https://frost-and-fizz.vercel.app/api/health` and `/api/wish-wall` + smoke-test core routes.

## 7. Final Verdict

**SAFE TO MERGE AFTER SPECIFIC FIXES (APPROVAL GATES)**

Specifically, wait for explicit owner approval to:
1. Create the Neon snapshot & run `drizzle/0001_new_year_gift_additive.sql` against Production `main` **before** merging.
2. Resolve the `README.md` merge conflict in favor of `feat/the-new-year-gift` and merge PR #1.
3. Update local `.env.local` to the Neon `preview` endpoint (`ep-icy-voice-bi9mutdj`).
