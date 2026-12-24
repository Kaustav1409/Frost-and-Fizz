import { describe, expect, it } from "vitest";
import { giftCreateSchema } from "@/lib/validation";

describe("Gift Validation Schemas", () => {
  it("accepts a valid gift creation payload", () => {
    const parsed = giftCreateSchema.parse({
      occasion: "christmas",
      templateKey: "velvet-gift-box",
      keepsakeKey: "tree-of-appreciation",
      themeKey: "midnight-forest",
      recipientName: "  Elena  ",
      senderName: "Kaustav",
      greeting: "Dearest Elena,",
      messageTitle: "A Winter Note for You",
      personalMessage: "Thank you for making this year brighter.",
      passcode: "snowfall2026",
      scheduledRevealAt: "2026-12-25T00:00:00.000Z",
      expiresAt: "2027-01-15T00:00:00.000Z",
    });

    expect(parsed.recipientName).toBe("Elena");
    expect(parsed.occasion).toBe("christmas");
  });

  it("rejects missing required recipient name", () => {
    const result = giftCreateSchema.safeParse({
      occasion: "christmas",
      templateKey: "velvet-gift-box",
      keepsakeKey: "tree-of-appreciation",
      recipientName: "   ",
      senderName: "Kaustav",
    });

    expect(result.success).toBe(false);
  });

  it("rejects expiration timestamps earlier than scheduled reveal timestamps", () => {
    const result = giftCreateSchema.safeParse({
      occasion: "new-year",
      templateKey: "winter-letter",
      keepsakeKey: "new-year-wish-jar",
      recipientName: "David",
      senderName: "Elena",
      scheduledRevealAt: "2027-01-01T00:00:00.000Z",
      expiresAt: "2026-12-31T00:00:00.000Z",
    });

    expect(result.success).toBe(false);
  });
});
