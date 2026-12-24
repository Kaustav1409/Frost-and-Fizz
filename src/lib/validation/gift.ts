import { z } from "zod";
import { sanitizeUserText } from "@/lib/security/sanitize";

export const GIFT_OCCASIONS = [
  "christmas",
  "new-year",
  "valentines-day",
  "birthday",
  "anniversary",
  "friendship-day",
  "graduation",
  "farewell",
  "personal-celebration",
] as const;

export type GiftOccasion = (typeof GIFT_OCCASIONS)[number];

export const GIFT_TEMPLATES = [
  "velvet-gift-box",
  "winter-letter",
  "memory-gallery",
  "christmas-photo-studio",
  "video-gif-greeting",
] as const;

export type GiftTemplate = (typeof GIFT_TEMPLATES)[number];

export const GIFT_KEEPSAKES = [
  "tree-of-appreciation",
  "new-year-wish-jar",
  "hidden-surprise-box",
  "festive-minigame",
] as const;

export type GiftKeepsake = (typeof GIFT_KEEPSAKES)[number];

export const GIFT_THEMES = [
  "midnight-forest",
  "deep-evergreen",
  "velvet-burgundy",
  "midnight-navy",
] as const;

export type GiftTheme = (typeof GIFT_THEMES)[number];

const cleanString = (maxLength: number) =>
  z
    .string()
    .transform((val) => sanitizeUserText(val, maxLength));

export const giftCreateSchema = z
  .object({
    occasion: z.enum(GIFT_OCCASIONS),
    templateKey: z.enum(GIFT_TEMPLATES),
    keepsakeKey: z.enum(GIFT_KEEPSAKES),
    themeKey: z.enum(GIFT_THEMES).default("midnight-forest"),
    recipientName: cleanString(120).pipe(
      z.string().min(1, "Recipient name is required."),
    ),
    senderName: cleanString(120).pipe(
      z.string().min(1, "Your name is required."),
    ),
    greeting: cleanString(200).default(""),
    messageTitle: cleanString(200).default(""),
    personalMessage: cleanString(5000).default(""),
    closingDedication: cleanString(300).default(""),
    musicTrack: z.string().max(120).nullable().optional(),
    passcode: z
      .string()
      .trim()
      .min(4, "Passcode must be at least 4 characters.")
      .max(64, "Passcode cannot exceed 64 characters.")
      .optional(),
    scheduledRevealAt: z.string().datetime().nullable().optional(),
    expiresAt: z.string().datetime().nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.scheduledRevealAt && data.expiresAt) {
      const revealMs = Date.parse(data.scheduledRevealAt);
      const expiryMs = Date.parse(data.expiresAt);
      if (expiryMs <= revealMs) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["expiresAt"],
          message: "Expiration time must be after the scheduled reveal time.",
        });
      }
    }
  });

export type GiftCreateInput = z.infer<typeof giftCreateSchema>;
