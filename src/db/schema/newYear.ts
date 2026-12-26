import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const wishWallStatusEnum = pgEnum("wish_wall_status", [
  "visible",
  "flagged",
  "hidden",
]);

export const groupRoomKindEnum = pgEnum("group_room_kind", [
  "wish_room",
  "memory_board",
  "quiz_room",
  "bingo_room",
]);

/**
 * Public community New Year Wish Wall (strictly separated from private gifts).
 */
export const wishWallEntries = pgTable(
  "wish_wall_entries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    category: varchar("category", { length: 48 }).notNull().default("2027"),
    displayName: varchar("display_name", { length: 80 }).notNull().default("Anonymous"),
    isAnonymous: boolean("is_anonymous").notNull().default(false),
    message: text("message").notNull(),
    likesCount: integer("likes_count").notNull().default(0),
    reportCount: integer("report_count").notNull().default(0),
    status: wishWallStatusEnum("status").notNull().default("visible"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("wish_wall_status_created_idx").on(table.status, table.createdAt),
    index("wish_wall_category_idx").on(table.category),
  ],
);

/**
 * Private New Year 2026 -> 2027 Memory Capsules.
 */
export const memoryCapsules = pgTable(
  "memory_capsules",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 64 }).notNull(),
    recipientName: varchar("recipient_name", { length: 120 }).notNull(),
    senderName: varchar("sender_name", { length: 120 }).notNull(),
    reflection: text("reflection").notNull().default(""),
    memoriesJson: jsonb("memories_json").$type<string[]>().notNull().default([]),
    achievementsJson: jsonb("achievements_json").$type<string[]>().notNull().default([]),
    predictionsJson: jsonb("predictions_json").$type<string[]>().notNull().default([]),
    revealAt: timestamp("reveal_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("memory_capsules_slug_uidx").on(table.slug)],
);

/**
 * Shareable New Year 2027 Resolution & Goal Boards.
 */
export const resolutions = pgTable(
  "resolutions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 64 }).notNull(),
    ownerName: varchar("owner_name", { length: 120 }).notNull(),
    year: integer("year").notNull().default(2027),
    goalsJson: jsonb("goals_json")
      .$type<Array<{ id: string; category: string; title: string; done: boolean }>>()
      .notNull()
      .default([]),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("resolutions_slug_uidx").on(table.slug)],
);

/**
 * Group New Year Celebration Rooms (shared wish rooms, memory boards, quiz/bingo).
 */
export const groupRooms = pgTable(
  "group_rooms",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    code: varchar("code", { length: 24 }).notNull(),
    kind: groupRoomKindEnum("kind").notNull().default("wish_room"),
    title: varchar("title", { length: 140 }).notNull(),
    hostName: varchar("host_name", { length: 120 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("group_rooms_code_uidx").on(table.code)],
);

export const groupRoomEntries = pgTable(
  "group_room_entries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    roomId: uuid("room_id")
      .notNull()
      .references(() => groupRooms.id, { onDelete: "cascade" }),
    authorName: varchar("author_name", { length: 120 }).notNull(),
    message: text("message").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("group_room_entries_room_idx").on(table.roomId, table.createdAt)],
);
