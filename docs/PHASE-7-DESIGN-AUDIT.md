# Phase 7 — UI/UX Design Audit (`The New Year Gift`)

**Branch:** `feat/phase-7-premium-ui-ux`  
**Base Commit:** `9426d4201fda4103dc181a2c8309726789b0c56f`  
**Tagline:** *Give More Than a Wish. Give a Memory.*  
**Scope:** Exclusively New Year 2027 (zero Christmas branding, zero Production changes).

## Prioritized Findings

### P1 — Legacy Branding & Dead Space on Core Flows
1. **`PublicGiftReveal.tsx` (`src/components/reveal/PublicGiftReveal.tsx`)**
   - Line 104 renders `"Visit Frost & Fizz"` on the `not_found` state instead of `"Visit The New Year Gift"`.
   - Mounts `<HangingOrnaments />` Christmas ornament overlays on the scheduled, locked, and ready gift reveal states.
   - Missing graceful media error fallback if a photo or video fails to load.
   - Missing an immediate skip/open-instantly transition path for `prefers-reduced-motion` / fast viewing.
2. **`CreatorProgressBar.tsx` (`src/components/creator/CreatorProgressBar.tsx`)**
   - Applies `pt-14 sm:pt-[76px]` under a `sticky top-0` header (which is already in document flow), creating unnecessary empty vertical space above the Gift Creator Studio progress bar.

### P2 — Design System & Surface Cohesion
3. **`globals.css` (`src/app/globals.css`)**
   - Align core Midnight Luxury tokens cleanly (`#080B18`, `#10182B`, `#D8B56D`, `#F7F2E8`, `#C7CBD5`, `#7767C8`) while keeping all existing CSS variable aliases intact so no component or test regresses.
   - Ensure consistent subtle border hairlines, glass elevation, and focus-visible rings across interactive controls.
4. **Homepage Visual Depth (`src/app/page.tsx`)**
   - Hero, timepiece, and countdown work well above the fold, but the page lacks a real preview of what a **published New Year gift letter** and **Social Studio frames** actually look like before a user clicks in.
   - Add a real, non-fabricated preview showcase (rendered directly from `FRAME_CATALOG` styling + an authentic sample letter card) and a concise **Privacy & Trust** strip (account-free, passcode lock, scheduled reveal, `noindex` private links). Zero fake testimonials, metrics, or user counts.

### P3 — Experience Polish
5. **Social Studio, Games & Interactive Pages**
   - Ensure consistent button/input ergonomics, `aria` labeling, subtle transitions, and mobile-first spacing across `/social-studio`, `/games`, `/countdown`, `/wish-wall`, `/capsule`, `/resolutions`, and `/groups`.
   - Keep all 16 designer frames, PNG/JPEG exports, all 6 real games, and all API/DB contracts unchanged.

## Execution Plan
1. Refine `globals.css` and shared UI primitives (`Card`, `Button`).
2. Upgrade `src/app/page.tsx` with real Keepsake & Frame preview showcase + Privacy & Trust band.
3. Fix `CreatorProgressBar.tsx` dead top spacing and refine studio step polish.
4. Upgrade `PublicGiftReveal.tsx` (remove legacy Christmas ornaments and `Frost & Fizz` copy, add graceful media error fallback, refine Midnight Luxury reveal).
5. Run `npm run typecheck`, `npm test`, `npm run build`, and headless Chrome Playwright visual QA across `360×800`, `390×844`, `430×932`, `768×1024`, `1024×768`, `1440×900`, `1920×1080`.
6. Write `docs/PHASE-7-ACCEPTANCE-REPORT.md`, commit, and push `feat/phase-7-premium-ui-ux`. Stop before merging to `main` or deploying Production.
