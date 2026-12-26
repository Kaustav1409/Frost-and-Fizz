# Phase 6 — Privacy Transparency & User Trust

- `/privacy`, `/terms`, and `/contact` are live under **The New Year Gift** branding with honest draft notices (zero fabricated company addresses, jurisdictions, or emails).
- Private gifts are isolated from the public Wish Wall and send `X-Robots-Tag: noindex, nofollow`.
- Passcodes are hashed with `scrypt` + unique random salt and excluded from `localStorage`.
- **Owner inputs required for full public disclosures:** `NEXT_PUBLIC_LEGAL_OPERATOR_NAME`, `NEXT_PUBLIC_LEGAL_JURISDICTION`, `NEXT_PUBLIC_SUPPORT_EMAIL`, `NEXT_PUBLIC_ABUSE_EMAIL`.
