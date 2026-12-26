-- Optional Additive Migration (0002) — Distributed Rate Limiting
-- Already active on Preview (br-small-leaf-bi6cp7f3).
-- Do NOT execute on Production (br-green-water-bislohrp) without explicit owner approval.
-- Safe and idempotent (IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS "public"."rate_limit_buckets" (
  "key" varchar(240) PRIMARY KEY NOT NULL,
  "count" integer NOT NULL,
  "reset_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "rate_limit_buckets_reset_at_idx"
  ON "public"."rate_limit_buckets" ("reset_at");
