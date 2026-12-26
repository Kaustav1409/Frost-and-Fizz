# Phase 2 — Performance & Accessibility Audit

## Live Production Load Times (Playwright `networkidle`, Desktop `1440×900`)

| Route | HTTP | Load Time |
| :--- | :---: | :---: |
| `/` | 200 | 2,885 ms |
| `/experiences` | 200 | 2,003 ms |
| `/social-studio` | 200 | 1,189 ms |
| `/games` | 200 | 1,688 ms |
| `/countdown` | 200 | 1,047 ms |
| `/wish-wall` | 200 | 1,448 ms |
| `/capsule` | 200 | 1,222 ms |
| `/resolutions` | 200 | 1,763 ms |
| `/groups` | 200 | 1,204 ms |
| `/create/step-1` | 200 | 2,011 ms |
| `/privacy` | 200 | 1,133 ms |
| `/terms` | 200 | 1,118 ms |
| `/contact` | 200 | 1,609 ms |

## Responsive & Accessibility Checks
- **40/40 route × viewport checks:** HTTP `200 OK`, **0 horizontal overflow** (`1440×900`, `768×1024`, `390×844`, `360×800`).
- **0 console errors**, **0 JS/hydration errors**.
- Shared First Load JS: **`103 kB`**.
- `prefers-reduced-motion` honored on `MidnightAmbience`, `NewYearTimepiece`, and CSS transitions.
- Semantic headings, skip-to-content link, keyboard focus rings, and accessible button/input labels verified.
