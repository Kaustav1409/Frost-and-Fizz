# Phase 6 — Architecture & Baseline Audit

- **Branch:** `feat/phase-6-public-launch-readiness` (from `main` @ `ab1e750902b101b09109b3ca1130420752d85e55`)
- **Production URL:** https://frost-and-fizz.vercel.app
- **Stack:** Next.js 15 App Router, React 19, strict TypeScript, Tailwind CSS v4, Drizzle ORM, Neon PostgreSQL, Neon S3 Object Storage, Vercel.
- **Database Branches:** Production `br-green-water-bislohrp` (10 tables intact), Preview `br-small-leaf-bi6cp7f3` (11 tables including `rate_limit_buckets`).

```mermaid
flowchart LR
  User["Sender / Recipient (No Login)"] --> Next["Next.js App Router (Vercel)"]
  Next --> API["Validated API Routes (Zod + Rate Limit)"]
  API --> DB["Neon PostgreSQL (Drizzle ORM)"]
  API --> S3["Neon S3 Private Object Storage"]
```
