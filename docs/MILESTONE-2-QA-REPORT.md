# The New Year Gift — Milestone 2 QA & Production-Readiness Report

> **Branch:** `feat/the-new-year-gift`  
> **Baseline Commit:** `3b9e13373b26bbabc61147aad5a302545741e986`  
> **Date:** December 26, 2026  
> **Production Safety:** `main`, Production Vercel deployment, and Production Neon DB (`br-green-water-bislohrp`) were **not modified**.

---

## A. Environment Safety
- **Branch verified:** `feat/the-new-year-gift`
- **Local `.env.local` finding (High — Manual Owner Action):** `.env.local` `DATABASE_URL` still points to the Production `main` endpoint (`ep-twilight-scene-bio8e1zo-pooler.c-5.ap-southeast-1.aws.neon.tech` / `br-green-water-bislohrp`). It was **not** overwritten and zero writes were made to Production.
- **Preview DB verified:** All additive schema tables (`wish_wall_entries`, `memory_capsules`, `resolutions`, `group_rooms`, `group_room_entries`) and synthetic CRUD/FK/cascade round-trips were verified exclusively on the isolated Neon `preview` branch (`br-small-leaf-bi6cp7f3` / `ep-icy-voice-bi9mutdj`).

## B. Automated Verification Suite
- **Vitest (`npm test`):** **17/17 test files passed, 94/94 tests passed** (after updating 4 legacy test files that still asserted old `Frost & Fizz` / Christmas copy).
  - Updated: `src/test/custom-music-upload.test.ts`, `src/test/design-system.test.tsx`, `src/test/homepage.test.tsx`, `src/test/creator.test.tsx`.
- **TypeScript (`npm run typecheck`):** Passed (**0 errors**).
- **Production Build (`npm run build`):** Passed (**0 errors, 43 routes compiled**).

## C. Real Headless Chrome QA (Playwright `channel: "chrome"`)
- **Viewports tested:** `1440×900` (desktop), `768×1024` (tablet), `390×844` (mobile), `360×800` (narrow mobile).
- **Route×viewport sweep:** **40/40 checks returned HTTP 200 OK**.
- **Horizontal overflow:** **0 issues** (`scrollWidth <= innerWidth` across all 40 checks).
- **Page/hydration errors:** **0**.
- **Interactive checks verified in real Chrome:**
  - Homepage live countdown ticks (`countdownTicking: true`).
  - Crystal Hourglass 2026→2027 canvas renders (`340×340`).
  - Social Media Studio exports exact canvas dimensions: `1080×1920`, `1080×1080`, `1080×1350`, `1200×630`.
  - Games Arcade: Trivia question answered and scored (`SCORE: 1`); all 6 games open and render cleanly.
  - Countdown page: `Launch Fireworks & Chime` button triggers cleanly with zero JS errors.
- **Visual defect caught & fixed:** New Year Trivia badge displayed `10 Questions` while the real question bank contains `8` questions — fixed to `8 Questions` in `src/components/games/NewYearGamesArcade.tsx`.
- **Expected console error noted:** `/api/wish-wall` returned `500` locally *only* because local `.env.local` points to Production `main` (where the new `wish_wall_entries` table has intentionally not been migrated yet).

## D. Security & Headers Confirmed
- `next.config.ts` enforces `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`, and `X-Robots-Tag: noindex, nofollow` on `/g/:path*`.
- All new New Year API routes use Zod validation, `sanitizeUserText`, Drizzle parameterized queries, and Neon-backed distributed rate limiting.
- Scheduled `revealAt` guard on `GET /api/capsules/[slug]` prevents early content exposure.

## E. Remaining Launch Blockers (Approval Required)
1. **High (Config):** Point local `.env.local` `DATABASE_URL` to the isolated Neon `preview` branch (`ep-icy-voice-bi9mutdj`) for safe local testing.
2. **High (Production Gate):** Explicit owner approval required before applying the 5 additive New Year tables to Production `main` (`br-green-water-bislohrp`) or merging `feat/the-new-year-gift`.
3. **Medium (Env):** Set `CRON_SECRET` and legal contact env vars (`NEXT_PUBLIC_LEGAL_*`) before full public launch.
4. **Low (Visual Polish):** On `qa-desktop-home.png`, consider slightly tightening top padding so the entire Countdown bar sits comfortably above the fold on `1440×900` screens.
