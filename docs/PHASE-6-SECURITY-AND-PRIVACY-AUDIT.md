# Phase 6 — Security & Privacy Audit

## Code-Level Findings (No P0/P1 Issues Found)

| Severity | Area | Evidence / Status |
| :---: | :--- | :--- |
| **PASS** | `GET /api/gifts/[slug]` | HMAC cookie verified, `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow`. |
| **PASS** | `PATCH`/`DELETE /api/gifts/[slug]` | Rate limited (`10/15m`), requires SHA-256 hashed `x-gift-edit-token`. |
| **PASS** | `POST /api/gifts/[slug]/unlock` | Dual rate limit (`5/15m` IP+slug, `25/15m` slug-wide), generic `401`. |
| **PASS** | `GET /api/media/[id]` | Enforces UUID, `published`, expiry (`410`), scheduled reveal (`403`), passcode (`403`), and bucket match (`403`). |
| **PASS** | `GET /api/capsules/[slug]` | Verified live on Preview: withholds private content before `revealAt`. |
| **PASS** | `GET/POST /api/internal/cleanup-media` | Fails closed (`503`) without `CRON_SECRET`, `timingSafeEqual`, defaults to `dryRun=true`. |
| **P2** | `PATCH /api/resolutions/[slug]` | Link-capability editing: anyone with the exact 72-bit random slug can update checklist progress. Add optional edit token later if read-only sharing is needed. |
| **P2** | Production `rate_limit_buckets` | Present on Preview only; Production uses in-memory fallback until `0002` is approved. |
| **P3** | Local `.env.local` | Still points to Production `main`; switch locally to `ep-icy-voice-bi9mutdj`. |
