CREATE TYPE "public"."gift_access_event_type" AS ENUM('viewed', 'unlocked', 'passcode_failed', 'thank_you_sent');--> statement-breakpoint
CREATE TYPE "public"."gift_status" AS ENUM('draft', 'published', 'expired', 'revoked');--> statement-breakpoint
CREATE TYPE "public"."keepsake_item_type" AS ENUM('tree_note', 'wish_jar', 'surprise', 'minigame_clue');--> statement-breakpoint
CREATE TYPE "public"."media_kind" AS ENUM('photo', 'gif', 'video', 'photo_studio');--> statement-breakpoint
CREATE TYPE "public"."media_status" AS ENUM('pending', 'uploaded', 'failed');--> statement-breakpoint
CREATE TABLE "gift_access_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"gift_id" uuid NOT NULL,
	"event_type" "gift_access_event_type" NOT NULL,
	"thank_you_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gift_keepsake_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"gift_id" uuid NOT NULL,
	"item_type" "keepsake_item_type" NOT NULL,
	"title" varchar(160) DEFAULT '' NOT NULL,
	"body" text NOT NULL,
	"author_label" varchar(120),
	"metadata_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gifts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(64) NOT NULL,
	"status" "gift_status" DEFAULT 'draft' NOT NULL,
	"occasion" varchar(64) NOT NULL,
	"template_key" varchar(64) NOT NULL,
	"keepsake_key" varchar(64) NOT NULL,
	"theme_key" varchar(64) DEFAULT 'midnight-forest' NOT NULL,
	"recipient_name" varchar(120) NOT NULL,
	"sender_name" varchar(120) NOT NULL,
	"greeting" varchar(200) DEFAULT '' NOT NULL,
	"message_title" varchar(200) DEFAULT '' NOT NULL,
	"personal_message" text DEFAULT '' NOT NULL,
	"closing_dedication" varchar(300) DEFAULT '' NOT NULL,
	"music_track" varchar(120),
	"config_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"passcode_hash" text,
	"edit_token_hash" varchar(128) NOT NULL,
	"scheduled_reveal_at" timestamp with time zone,
	"expires_at" timestamp with time zone,
	"opened_count" integer DEFAULT 0 NOT NULL,
	"first_opened_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gift_memories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"gift_id" uuid NOT NULL,
	"media_asset_id" uuid,
	"caption" text DEFAULT '' NOT NULL,
	"memory_date" varchar(64),
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media_assets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"gift_id" uuid,
	"bucket" varchar(120) NOT NULL,
	"object_key" varchar(512) NOT NULL,
	"media_kind" "media_kind" NOT NULL,
	"mime_type" varchar(100) NOT NULL,
	"byte_size" integer NOT NULL,
	"original_filename" varchar(255),
	"status" "media_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "gift_access_logs" ADD CONSTRAINT "gift_access_logs_gift_id_gifts_id_fk" FOREIGN KEY ("gift_id") REFERENCES "public"."gifts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gift_keepsake_items" ADD CONSTRAINT "gift_keepsake_items_gift_id_gifts_id_fk" FOREIGN KEY ("gift_id") REFERENCES "public"."gifts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gift_memories" ADD CONSTRAINT "gift_memories_gift_id_gifts_id_fk" FOREIGN KEY ("gift_id") REFERENCES "public"."gifts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gift_memories" ADD CONSTRAINT "gift_memories_media_asset_id_media_assets_id_fk" FOREIGN KEY ("media_asset_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_gift_id_gifts_id_fk" FOREIGN KEY ("gift_id") REFERENCES "public"."gifts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "gift_access_logs_gift_idx" ON "gift_access_logs" USING btree ("gift_id","created_at");--> statement-breakpoint
CREATE INDEX "gift_keepsake_items_gift_idx" ON "gift_keepsake_items" USING btree ("gift_id","sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "gifts_slug_uidx" ON "gifts" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "gifts_status_idx" ON "gifts" USING btree ("status");--> statement-breakpoint
CREATE INDEX "gifts_scheduled_reveal_idx" ON "gifts" USING btree ("scheduled_reveal_at");--> statement-breakpoint
CREATE INDEX "gift_memories_gift_idx" ON "gift_memories" USING btree ("gift_id","sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "media_assets_object_key_uidx" ON "media_assets" USING btree ("object_key");--> statement-breakpoint
CREATE INDEX "media_assets_gift_idx" ON "media_assets" USING btree ("gift_id");