import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  text,
  integer,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const giftStatusEnum = pgEnum("gift_status", [
  "draft",
  "published",
  "expired",
  "revoked",
]);

export const keepsakeItemTypeEnum = pgEnum("keepsake_item_type", [
  "tree_note",
  "wish_jar",
  "surprise",
  "minigame_clue",
]);

export const giftAccessEventTypeEnum = pgEnum("gift_access_event_type", [
  "viewed",
  "unlocked",
  "passcode_failed",
  "thank_you_sent",
]);

/**
 * Core gift record. Stores creator configuration, recipient details,
 * personalized letter content, access controls (scrypt passcode hash,
 * SHA-256 sender edit token hash), scheduled reveal timestamp, and expiry.
 */
export const gifts = pgTable(
  "gifts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 64 }).notNull(),
    status: giftStatusEnum("status").notNull().default("draft"),

    // Creator studio selections
    occasion: varchar("occasion", { length: 64 }).notNull(),
    templateKey: varchar("template_key", { length: 64 }).notNull(),
    keepsakeKey: varchar("keepsake_key", { length: 64 }).notNull(),
    themeKey: varchar("theme_key", { length: 64 }).notNull().default("midnight-forest"),

    // Recipient & sender personalization
    recipientName: varchar("recipient_name", { length: 120 }).notNull(),
    senderName: varchar("sender_name", { length: 120 }).notNull(),
    greeting: varchar("greeting", { length: 200 }).notNull().default(""),
    messageTitle: varchar("message_title", { length: 200 }).notNull().default(""),
    personalMessage: text("personal_message").notNull().default(""),
    closingDedication: varchar("closing_dedication", { length: 300 }).notNull().default(""),
    musicTrack: varchar("music_track", { length: 120 }),

    // Template-specific & surprise configuration
    configJson: jsonb("config_json").$type<Record<string, unknown>>().notNull().default({}),

    // Access control & security (never plaintext)
    passcodeHash: text("passcode_hash"),
    editTokenHash: varchar("edit_token_hash", { length: 128 }).notNull(),

    // Scheduling & lifecycle
    scheduledRevealAt: timestamp("scheduled_reveal_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    openedCount: integer("opened_count").notNull().default(0),
    firstOpenedAt: timestamp("first_opened_at", { withTimezone: true }),

    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("gifts_slug_uidx").on(table.slug),
    index("gifts_status_idx").on(table.status),
    index("gifts_scheduled_reveal_idx").on(table.scheduledRevealAt),
  ],
);

/**
 * Interactive keepsake entries (Tree of Appreciation notes, New Year Wish Jar
 * entries, hidden surprises, and mini-game prompts).
 */
export const giftKeepsakeItems = pgTable(
  "gift_keepsake_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    giftId: uuid("gift_id")
      .notNull()
      .references(() => gifts.id, { onDelete: "cascade" }),
    itemType: keepsakeItemTypeEnum("item_type").notNull(),
    title: varchar("title", { length: 160 }).notNull().default(""),
    body: text("body").notNull(),
    authorLabel: varchar("author_label", { length: 120 }),
    metadataJson: jsonb("metadata_json").$type<Record<string, unknown>>().notNull().default({}),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("gift_keepsake_items_gift_idx").on(table.giftId, table.sortOrder)],
);

/**
 * Audit & delivery feedback events (recipient views, unlocks, thank-you notes).
 */
export const giftAccessLogs = pgTable(
  "gift_access_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    giftId: uuid("gift_id")
      .notNull()
      .references(() => gifts.id, { onDelete: "cascade" }),
    eventType: giftAccessEventTypeEnum("event_type").notNull(),
    thankYouNote: text("thank_you_note"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("gift_access_logs_gift_idx").on(table.giftId, table.createdAt)],
);
