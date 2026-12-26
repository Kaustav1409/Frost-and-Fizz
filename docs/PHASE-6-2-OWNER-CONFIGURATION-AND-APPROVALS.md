# Phase 6.2 — Owner Configuration & Approvals

| Item | Status | Required For |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_LEGAL_OPERATOR_NAME` | Missing (owner input) | Broad public launch legal disclosure |
| `NEXT_PUBLIC_LEGAL_JURISDICTION` | Missing (owner input) | Broad public launch terms |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Missing (owner input) | User support & privacy inquiries |
| `NEXT_PUBLIC_ABUSE_EMAIL` | Missing (owner input) | Safety & abuse reporting |
| `CRON_SECRET` | Missing (optional; fails closed `503`) | Enabling scheduled orphan-media cleanup |
| `drizzle/0002_rate_limit_buckets_additive.sql` | Preview only (optional) | Cross-instance distributed rate limiting |
| Local `.env.local` `DATABASE_URL` | Points to Prod `main` | Safe local DB development (`ep-icy-voice-bi9mutdj`) |
