# Frost & Fizz — Phase 9.4G: New Year 2027 Soft-Launch Architecture (100 Unique Creators)

**Status:** Design Ready — **NOT yet activated on Production** (awaiting explicit owner approval before enabling any capacity restriction).

## Goal
Support an initial **account-free** soft launch capped at **100 unique gift creators** (never capping recipients or gift views, never requiring signup/login, and never affecting previously published gifts).

## Recommended Account-Free Enforcement Architecture (Neon PostgreSQL)

### 1. Anonymous Creator Identity (Privacy-Conscious)
- When a visitor first publishes a gift, issue an opaque signed `HttpOnly` cookie: `ff_creator_id` (32-byte random token, `SameSite=Lax`, `Secure` in production, 30-day TTL).
- Store **only** `creator_hash = HMAC-SHA256(token_or_ip_subnet, GIFT_ACCESS_TOKEN_SECRET)` in Postgres — never raw IPs or personal identifiers.
- A returning creator with their `ff_creator_id` cookie can publish multiple gifts while still counting as **1 unique creator** toward the 100-creator cap.

### 2. Persistent Atomic Table (Neon PostgreSQL — Zero Extra Cost)
```sql
CREATE TABLE IF NOT EXISTS "public"."launch_creators" (
  "creator_hash" varchar(128) PRIMARY KEY NOT NULL,
  "first_gift_at" timestamptz NOT NULL DEFAULT now(),
  "last_gift_at" timestamptz NOT NULL DEFAULT now(),
  "gift_count" integer NOT NULL DEFAULT 1
);
```

### 3. Server-Side Enforcement Inside `POST /api/gifts`
- Controlled by env var `SOFT_LAUNCH_CREATOR_CAP` (unset/0 = disabled; `100` = soft-launch cap active).
- Inside an atomic check:
  1. Look up `creator_hash` in `launch_creators`. If already present → **allow** & increment `gift_count`.
  2. If not present → run `SELECT COUNT(*) FROM launch_creators`.
     - If `< SOFT_LAUNCH_CREATOR_CAP` → insert new row & **allow**.
     - If `>= SOFT_LAUNCH_CREATOR_CAP` → return HTTP `429` (`LAUNCH_CAPACITY_REACHED`) with a warm festive notice (*"Our initial 100-creator New Year 2027 wave is full — thank you for the love! Existing gift links remain open."*).
- **Recipients (`/g/[slug]`, `/api/gifts/[slug]/unlock`, `/api/media/[id]`) are NEVER checked against the creator cap.**

### 4. Admin Usage Visibility
- Protected internal check (`CRON_SECRET` bearer token): `GET /api/internal/launch-status` returning `{ cap, uniqueCreators, totalGiftsPublished, remainingSlots }` (zero PII, zero gift contents).

### 5. Rollout Gate (Requires Owner Approval)
1. Approve & create `launch_creators` on Neon `main` (`br-green-water-bislohrp`).
2. Test concurrency & bypass resistance on Preview (`SOFT_LAUNCH_CREATOR_CAP=2`).
3. Set `SOFT_LAUNCH_CREATOR_CAP=100` in Vercel Production when ready to open the soft-launch wave.
