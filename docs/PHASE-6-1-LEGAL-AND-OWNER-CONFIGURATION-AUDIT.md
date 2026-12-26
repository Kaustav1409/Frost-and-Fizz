# Phase 6.1 — Legal & Owner Configuration Audit

- `/privacy`, `/terms`, and `/contact` render cleanly under **The New Year Gift** with honest draft notices and zero fabricated emails/addresses.
- **Missing Owner Env Vars (Vercel Production):** `NEXT_PUBLIC_LEGAL_OPERATOR_NAME`, `NEXT_PUBLIC_LEGAL_JURISDICTION`, `NEXT_PUBLIC_SUPPORT_EMAIL`, `NEXT_PUBLIC_ABUSE_EMAIL`.
- Fail-safe behavior confirmed: missing variables show explicit owner-config notes instead of placeholder/fake contact info.
