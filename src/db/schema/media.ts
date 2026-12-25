import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  text,
  integer,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { gifts } from "./gifts";

export const mediaKindEnum = pgEnum("media_kind", [
  "photo",
  "gif",
  "video",
  "photo_studio",
  "audio",
]);

export const mediaStatusEnum = pgEnum("media_status", [
  "pending",
  "uploaded",
  "failed",
]);

/**
 * Tracks user-uploaded media stored in Neon S3-compatible Object Storage.
 * Stores object keys (never raw file bytes) so storage branches with Postgres.
 */
export const mediaAssets = pgTable(
  "media_assets",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    giftId: uuid("gift_id").references(() => gifts.id, { onDelete: "set null" }),
    bucket: varchar("bucket", { length: 120 }).notNull(),
    objectKey: varchar("object_key", { length: 512 }).notNull(),
    mediaKind: mediaKindEnum("media_kind").notNull(),
    mimeType: varchar("mime_type", { length: 100 }).notNull(),
    byteSize: integer("byte_size").notNull(),
    originalFilename: varchar("original_filename", { length: 255 }),
    status: mediaStatusEnum("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("media_assets_object_key_uidx").on(table.objectKey),
    index("media_assets_gift_idx").on(table.giftId),
  ],
);

/**
 * Ordered photo/memory gallery items attached to a gift.
 */
export const giftMemories = pgTable(
  "gift_memories",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    giftId: uuid("gift_id")
      .notNull()
      .references(() => gifts.id, { onDelete: "cascade" }),
    mediaAssetId: uuid("media_asset_id").references(() => mediaAssets.id, {
      onDelete: "set null",
    }),
    caption: text("caption").notNull().default(""),
    memoryDate: varchar("memory_date", { length: 64 }),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("gift_memories_gift_idx").on(table.giftId, table.sortOrder)],
);
