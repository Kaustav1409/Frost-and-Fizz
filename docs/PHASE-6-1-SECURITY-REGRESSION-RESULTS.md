# Phase 6.1 — Security Regression Results

- Added explicit `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow` headers to `GET /api/resolutions/[slug]`, `GET /api/capsules/[slug]`, and `GET /api/groups/[code]`.
- All existing security tests (`security.test.ts`, `phase7-security-qa.test.tsx`, `phase9-3c-isolation.test.ts`, `phase9-4c-uploads.test.ts`, `phase9-4d-security.test.ts`, `phase9-4e-cleanup.test.ts`) pass cleanly.
