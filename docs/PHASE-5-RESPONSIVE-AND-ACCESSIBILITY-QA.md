# Phase 5 — Responsive & Accessibility QA

- Font pairing (`Cormorant Garamond` + `Plus Jakarta Sans` + `Source Code Pro`) uses `display: "swap"` to prevent invisible text during load.
- Category filter pills and 16-frame selector wrap cleanly with internal vertical scroll (`max-h-[210px]`) to prevent mobile overflow.
- Photo zoom/pan sliders use native accessible `<input type="range">` controls with clear labels.
- Existing `prefers-reduced-motion` and skip-to-content safeguards remain intact.
