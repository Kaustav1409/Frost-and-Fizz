import { describe, expect, it } from "vitest";
import { buildSafeObjectKey, mediaUploadRequestSchema } from "@/lib/storage";

describe("Object Storage Validation", () => {
  it("accepts valid photo, GIF, and short video upload metadata", () => {
    expect(
      mediaUploadRequestSchema.safeParse({
        mediaKind: "photo",
        mimeType: "image/jpeg",
        byteSize: 2 * 1024 * 1024,
      }).success,
    ).toBe(true);

    expect(
      mediaUploadRequestSchema.safeParse({
        mediaKind: "gif",
        mimeType: "image/gif",
        byteSize: 4 * 1024 * 1024,
      }).success,
    ).toBe(true);

    expect(
      mediaUploadRequestSchema.safeParse({
        mediaKind: "video",
        mimeType: "video/mp4",
        byteSize: 12 * 1024 * 1024,
      }).success,
    ).toBe(true);
  });

  it("rejects SVG/HTML uploads and oversized files", () => {
    expect(
      mediaUploadRequestSchema.safeParse({
        mediaKind: "photo",
        mimeType: "image/svg+xml",
        byteSize: 1024,
      }).success,
    ).toBe(false);

    expect(
      mediaUploadRequestSchema.safeParse({
        mediaKind: "photo",
        mimeType: "image/png",
        byteSize: 25 * 1024 * 1024,
      }).success,
    ).toBe(false);
  });

  it("builds opaque, traversal-safe object keys", () => {
    const key = buildSafeObjectKey({
      mediaKind: "photo_studio",
      mimeType: "image/webp",
      giftId: "123e4567-e89b-12d3-a456-426614174000",
    });

    expect(key).toMatch(
      /^gifts\/123e4567-e89b-12d3-a456-426614174000\/photo_studio\/[a-f0-9]{32}\.webp$/,
    );
    expect(key).not.toContain("..");
  });
});
