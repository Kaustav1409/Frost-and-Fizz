# Phase 6.1 — Resolution Link Privacy & Access Control

- **Decision:** Keep the intentional anonymous link-capability model (72-bit cryptographic slug via `crypto.randomBytes(9)` base64url) to preserve zero-account UX and avoid breaking existing links.
- **Hardening Implemented:**
  - Added `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow` to `GET /api/resolutions/[slug]`, `GET /api/capsules/[slug]`, and `GET /api/groups/[code]`.
  - Added an honest inline transparency disclosure in `/resolutions`: *"Anyone with this exact private link can view and check off goals on this board."*
- **Controls Verified:** `PATCH /api/resolutions/[slug]` is Zod-validated, sanitized, and rate-limited (`40/10m`).
