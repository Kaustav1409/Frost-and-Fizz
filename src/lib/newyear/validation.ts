import crypto from "node:crypto";
import { z } from "zod";
import { sanitizeUserText } from "@/lib/security/sanitize";

export const WISH_CATEGORIES = [
  "2027",
  "World",
  "Friends",
  "Self",
  "Gratitude",
] as const;

export const RESOLUTION_CATEGORIES = [
  "Learning",
  "Career",
  "Fitness",
  "Creativity",
  "Relationships",
  "Travel",
  "Personal Growth",
] as const;

export const createWishSchema = z.object({
  category: z.enum(WISH_CATEGORIES).default("2027"),
  displayName: z.string().max(80).optional().default(""),
  isAnonymous: z.boolean().optional().default(false),
  message: z
    .string()
    .transform((v) => sanitizeUserText(v, 280))
    .refine((v) => v.length >= 2, "Wish must be at least 2 characters.")
    .refine((v) => v.length <= 280, "Wish cannot exceed 280 characters."),
});

export const wishActionSchema = z.object({
  action: z.enum(["like", "report"]),
});

export const createCapsuleSchema = z.object({
  recipientName: z
    .string()
    .transform((v) => sanitizeUserText(v, 120))
    .refine((v) => v.length >= 1, "Recipient name is required."),
  senderName: z
    .string()
    .transform((v) => sanitizeUserText(v, 120))
    .refine((v) => v.length >= 1, "Sender name is required."),
  reflection: z
    .string()
    .max(3000)
    .optional()
    .default("")
    .transform((v) => sanitizeUserText(v, 3000)),
  memories: z
    .array(z.string().transform((v) => sanitizeUserText(v, 400)))
    .max(25)
    .optional()
    .default([]),
  achievements: z
    .array(z.string().transform((v) => sanitizeUserText(v, 400)))
    .max(25)
    .optional()
    .default([]),
  predictions: z
    .array(z.string().transform((v) => sanitizeUserText(v, 400)))
    .max(25)
    .optional()
    .default([]),
  revealAt: z.string().datetime().nullable().optional(),
});

export const goalItemSchema = z.object({
  id: z.string().min(1).max(64),
  category: z.enum(RESOLUTION_CATEGORIES),
  title: z
    .string()
    .transform((v) => sanitizeUserText(v, 180))
    .refine((v) => v.length >= 1, "Goal title is required."),
  done: z.boolean().default(false),
});

export const createResolutionSchema = z.object({
  ownerName: z
    .string()
    .transform((v) => sanitizeUserText(v, 120))
    .refine((v) => v.length >= 1, "Board title or name is required."),
  year: z.number().int().min(2027).max(2035).optional().default(2027),
  goals: z.array(goalItemSchema).min(1).max(30),
});

export const updateResolutionSchema = z.object({
  ownerName: z
    .string()
    .transform((v) => sanitizeUserText(v, 120))
    .optional(),
  goals: z.array(goalItemSchema).max(30),
});

export const createGroupRoomSchema = z.object({
  title: z
    .string()
    .transform((v) => sanitizeUserText(v, 140))
    .refine((v) => v.length >= 2, "Room title must be at least 2 characters."),
  hostName: z
    .string()
    .transform((v) => sanitizeUserText(v, 120))
    .refine((v) => v.length >= 1, "Host name is required."),
  kind: z
    .enum(["wish_room", "memory_board", "quiz_room", "bingo_room"])
    .optional()
    .default("wish_room"),
});

export const createGroupEntrySchema = z.object({
  authorName: z
    .string()
    .transform((v) => sanitizeUserText(v, 120))
    .refine((v) => v.length >= 1, "Your name is required."),
  message: z
    .string()
    .transform((v) => sanitizeUserText(v, 600))
    .refine((v) => v.length >= 1, "Message cannot be empty."),
});

export const uuidSchema = z.string().uuid();
export const slugSchema = z
  .string()
  .min(4)
  .max(64)
  .regex(/^[a-zA-Z0-9_-]+$/);
export const roomCodeSchema = z
  .string()
  .min(4)
  .max(24)
  .regex(/^[A-Z0-9-]+$/);

export function generateSafeSlug(prefix: string): string {
  const raw = crypto.randomBytes(9).toString("base64url");
  return `${prefix}-${raw}`.slice(0, 64);
}

export function generateRoomCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(6);
  let code = "";
  for (let i = 0; i < 6; i += 1) {
    code += alphabet[bytes[i]! % alphabet.length];
  }
  return `NY27-${code}`;
}

export function getClientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}
