import { randomBytes } from "crypto";
import { z } from "zod";

export const MEDIA_KINDS = [
  "photo",
  "gif",
  "video",
  "photo_studio",
  "audio",
] as const;
export type MediaKind = (typeof MEDIA_KINDS)[number];

export const ALLOWED_MIME_TYPES: Record<MediaKind, readonly string[]> = {
  photo: ["image/jpeg", "image/png", "image/webp"],
  photo_studio: ["image/jpeg", "image/png", "image/webp"],
  gif: ["image/gif", "image/webp"],
  video: ["video/webm", "video/mp4"],
  audio: [
    "audio/mpeg",
    "audio/wav",
    "audio/x-wav",
    "audio/wave",
    "audio/mp4",
    "audio/x-m4a",
  ],
};

export const MAX_FILE_BYTES: Record<MediaKind, number> = {
  photo: 10 * 1024 * 1024, // 10 MB
  photo_studio: 12 * 1024 * 1024, // 12 MB
  gif: 15 * 1024 * 1024, // 15 MB
  video: 50 * 1024 * 1024, // 50 MB
  audio: 10 * 1024 * 1024, // 10 MB
};

const MIME_TO_EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "video/webm": "webm",
  "video/mp4": "mp4",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/wave": "wav",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
};

export const mediaUploadRequestSchema = z
  .object({
    giftId: z.string().uuid().optional(),
    mediaKind: z.enum(MEDIA_KINDS),
    mimeType: z.string().min(3).max(100),
    byteSize: z.number().int().positive(),
    originalFilename: z.string().min(1).max(200).optional(),
  })
  .superRefine((data, ctx) => {
    const allowed = ALLOWED_MIME_TYPES[data.mediaKind];
    if (!allowed.includes(data.mimeType)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["mimeType"],
        message: `Unsupported file type "${data.mimeType}" for ${data.mediaKind}. Allowed: ${allowed.join(", ")}.`,
      });
    }

    const maxBytes = MAX_FILE_BYTES[data.mediaKind];
    if (data.byteSize > maxBytes) {
      const maxMb = Math.round(maxBytes / (1024 * 1024));
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["byteSize"],
        message: `File exceeds the ${maxMb} MB limit for ${data.mediaKind}.`,
      });
    }
  });

export type MediaUploadRequest = z.infer<typeof mediaUploadRequestSchema>;

/**
 * Generates an opaque, traversal-safe S3 object key scoped by gift and media kind.
 * Never embeds untrusted user filenames in the storage path.
 */
export function buildSafeObjectKey(options: {
  mediaKind: MediaKind;
  mimeType: string;
  giftId?: string;
}): string {
  const ext = MIME_TO_EXTENSION[options.mimeType];
  if (!ext) {
    throw new Error(`Unsupported MIME type for object key: ${options.mimeType}`);
  }
  const scope = options.giftId ?? "unassigned";
  const randomId = randomBytes(16).toString("hex");
  return `gifts/${scope}/${options.mediaKind}/${randomId}.${ext}`;
}
