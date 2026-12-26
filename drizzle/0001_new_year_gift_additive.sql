-- The New Year Gift — Additive Migration (0001)
-- Safe, idempotent, zero-destructive migration for New Year 2027 tables.
-- Does NOT drop, alter, recreate, or modify any existing Frost & Fizz tables,
-- columns, enum values, or data.
--
-- Target verification BEFORE running against Production (br-green-water-bislohrp):
--   1. Create a Neon snapshot or recovery branch first.
--   2. Run one statement per call if executing via Neon MCP run_sql.
--   3. Safe to re-run (uses IF NOT EXISTS and duplicate_object guards).

DO $$ BEGIN
  CREATE TYPE "public"."wish_wall_status" AS ENUM ('visible', 'flagged', 'hidden');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "public"."group_room_kind" AS ENUM ('wish_room', 'memory_board', 'quiz_room', 'bingo_room');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "public"."wish_wall_entries" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "category" varchar(48) DEFAULT '2027' NOT NULL,
  "display_name" varchar(80) DEFAULT 'Anonymous' NOT NULL,
  "is_anonymous" boolean DEFAULT false NOT NULL,
  "message" text NOT NULL,
  "likes_count" integer DEFAULT 0 NOT NULL,
  "report_count" integer DEFAULT 0 NOT NULL,
  "status" "public"."wish_wall_status" DEFAULT 'visible' NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "public"."memory_capsules" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "slug" varchar(64) NOT NULL UNIQUE,
  "recipient_name" varchar(120) NOT NULL,
  "sender_name" varchar(120) NOT NULL,
  "reflection" text DEFAULT '' NOT NULL,
  "memories_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "achievements_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "predictions_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "reveal_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "public"."resolutions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "slug" varchar(64) NOT NULL UNIQUE,
  "owner_name" varchar(120) NOT NULL,
  "year" integer DEFAULT 2027 NOT NULL,
  "goals_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "public"."group_rooms" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "code" varchar(24) NOT NULL UNIQUE,
  "kind" "public"."group_room_kind" DEFAULT 'wish_room' NOT NULL,
  "title" varchar(140) NOT NULL,
  "host_name" varchar(120) NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "public"."group_room_entries" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "room_id" uuid NOT NULL REFERENCES "public"."group_rooms"("id") ON DELETE CASCADE,
  "author_name" varchar(120) NOT NULL,
  "message" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "wish_wall_status_created_idx"
  ON "public"."wish_wall_entries" ("status", "created_at");

CREATE INDEX IF NOT EXISTS "wish_wall_category_idx"
  ON "public"."wish_wall_entries" ("category");

CREATE INDEX IF NOT EXISTS "group_room_entries_room_idx"
  ON "public"."group_room_entries" ("room_id", "created_at");
