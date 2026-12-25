import { z } from "zod";
import { sanitizeUserText } from "@/lib/security/sanitize";

const cleanText = (maxLength: number) =>
  z.string().transform((v) => sanitizeUserText(v, maxLength));

export const publishPhotoSchema = z.object({
  assetId: z.string().uuid("Invalid media asset ID."),
  caption: cleanText(300).default(""),
});

export const publishAddOnSchema = z.object({
  id: z.enum([
    "hidden-surprise",
    "personal-memory",
    "video-greeting",
    "gif-moment",
    "special-wish",
  ]),
  enabled: z.boolean(),
  note: cleanText(400).default(""),
});

export const publishOrnamentSchema = z.object({
  label: cleanText(120).pipe(z.string().min(1)),
  note: cleanText(600).default(""),
});

export const publishCustomizationSchema = z.object({
  atmospherePreset: z
    .enum([
      "midnight-christmas",
      "golden-wonderland",
      "cozy-winter",
      "elegant-burgundy",
    ])
    .default("midnight-christmas"),
  snowfallIntensity: z.number().int().min(0).max(80).default(40),
  ambientGlow: z.boolean().default(true),
  letterStyle: z
    .enum(["editorial", "poetic-italic", "warm-classic"])
    .default("editorial"),
  fontSizeScale: z
    .enum(["compact", "comfortable", "grand"])
    .default("comfortable"),
  revealPace: z.enum(["gentle", "cinematic", "brisk"]).default("cinematic"),
  autoPlayStages: z.boolean().default(false),
  musicTrack: z
    .enum([
      "we-wish-you-a-merry-christmas",
      "sugar-plum-fairy",
      "up-on-a-housetop",
      "custom",
      "none",
      // Legacy values preserved for backwards compatibility with older saved drafts
      "silent-night",
      "winter-waltz",
      "hearthside-piano",
    ])
    .default("we-wish-you-a-merry-christmas"),
  musicStartOnTap: z.boolean().default(true),
  customMusicAssetId: z.string().uuid("Invalid audio asset ID.").optional(),
  customMusicName: cleanText(200).optional(),
  dedicationSignature: cleanText(80).default("With love"),
  showReplayButton: z.boolean().default(true),
});

export const publishGiftSchema = z
  .object({
    templateId: z.enum([
      "tree-of-appreciation",
      "magical-gift-boxes",
      "christmas-photo-studio",
      "new-year-wish-jar",
    ]),
    themeId: z.enum([
      "midnight-evergreen",
      "winter-velvet",
      "starlit-navy",
      "candlelight-manor",
    ]),
    occasion: cleanText(64).pipe(z.string().min(1, "Occasion is required.")),
    recipientName: cleanText(120).pipe(
      z.string().min(2, "Recipient's name must be at least 2 characters."),
    ),
    senderName: cleanText(120).default("A Friend"),
    recipientGreeting: cleanText(200).default(""),
    messageTitle: cleanText(200).default("A Winter Note for You"),
    personalMessage: cleanText(2000).pipe(
      z
        .string()
        .min(10, "Personal message must be at least 10 characters."),
    ),
    messageStyle: z
      .enum(["regular", "italic", "handwriting"])
      .default("regular"),
    photos: z.array(publishPhotoSchema).max(8).default([]),
    addOns: z.array(publishAddOnSchema).max(5).default([]),
    ornaments: z.array(publishOrnamentSchema).max(12).default([]),
    finalDedication: cleanText(300).default(""),
    customization: publishCustomizationSchema.default({}),
    privacyMode: z
      .enum(["anyone-with-link", "passcode-protected"])
      .default("anyone-with-link"),
    passcode: z.string().trim().max(64).optional(),
    enableExpiry: z.boolean().default(false),
    expiryDate: z.string().optional(),
    allowReplay: z.boolean().default(true),
    allowDownload: z.boolean().default(true),
    allowReshare: z.boolean().default(false),
    deliveryMode: z.enum(["send-now", "schedule-later"]).default("send-now"),
    scheduledDateTime: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.privacyMode === "passcode-protected") {
      if (!data.passcode || data.passcode.length < 4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["passcode"],
          message: "Passcode must be at least 4 characters.",
        });
      }
    }

    if (data.enableExpiry) {
      if (!data.expiryDate || Number.isNaN(Date.parse(data.expiryDate))) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["expiryDate"],
          message: "Please provide a valid expiration date.",
        });
      } else if (Date.parse(data.expiryDate) <= Date.now()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["expiryDate"],
          message: "Expiration date must be in the future.",
        });
      }
    }

    if (data.deliveryMode === "schedule-later") {
      if (
        !data.scheduledDateTime ||
        Number.isNaN(Date.parse(data.scheduledDateTime))
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["scheduledDateTime"],
          message: "Please provide a valid scheduled reveal date and time.",
        });
      } else if (Date.parse(data.scheduledDateTime) <= Date.now()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["scheduledDateTime"],
          message: "Scheduled reveal time must be in the future.",
        });
      }
    }
  });

export type PublishGiftInput = z.infer<typeof publishGiftSchema>;

export const unlockGiftSchema = z.object({
  passcode: z
    .string()
    .trim()
    .min(1, "Passcode is required.")
    .max(64, "Passcode is too long."),
});

export const updateGiftSchema = z.object({
  recipientName: cleanText(120).pipe(z.string().min(2)).optional(),
  messageTitle: cleanText(200).optional(),
  personalMessage: cleanText(2000).pipe(z.string().min(10)).optional(),
  finalDedication: cleanText(300).optional(),
});
