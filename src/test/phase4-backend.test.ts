import { describe, expect, it } from "vitest";
import { publishGiftSchema, unlockGiftSchema } from "@/lib/gifts/schema";
import { checkRateLimit, resetRateLimitKey } from "@/lib/security/rateLimit";
import { detectImageMimeFromBytes } from "@/lib/storage/magicBytes";

describe("Phase 4 Backend Validation, Magic Bytes & Rate Limiting", () => {
  describe("publishGiftSchema", () => {
    const validBase = {
      templateId: "tree-of-appreciation" as const,
      themeId: "midnight-evergreen" as const,
      occasion: "Christmas 2026",
      recipientName: "Elena",
      senderName: "Kaustav",
      personalMessage: "Wishing you a warm and magical Christmas night.",
      privacyMode: "anyone-with-link" as const,
      deliveryMode: "send-now" as const,
    };

    it("accepts a valid gift publish payload", () => {
      const parsed = publishGiftSchema.parse(validBase);
      expect(parsed.recipientName).toBe("Elena");
      expect(parsed.templateId).toBe("tree-of-appreciation");
    });

    it("rejects short passcodes when passcode-protected mode is enabled", () => {
      const res = publishGiftSchema.safeParse({
        ...validBase,
        privacyMode: "passcode-protected",
        passcode: "12",
      });
      expect(res.success).toBe(false);
    });

    it("rejects past expiration dates and past scheduled reveal times", () => {
      const expired = publishGiftSchema.safeParse({
        ...validBase,
        enableExpiry: true,
        expiryDate: "2020-01-01",
      });
      expect(expired.success).toBe(false);

      const pastSchedule = publishGiftSchema.safeParse({
        ...validBase,
        deliveryMode: "schedule-later",
        scheduledDateTime: "2020-01-01T12:00",
      });
      expect(pastSchedule.success).toBe(false);
    });

    it("validates unlockGiftSchema", () => {
      expect(unlockGiftSchema.safeParse({ passcode: "" }).success).toBe(false);
      expect(unlockGiftSchema.safeParse({ passcode: "snow2026" }).success).toBe(
        true,
      );
    });
  });

  describe("detectImageMimeFromBytes", () => {
    it("detects genuine JPEG, PNG, WebP, and GIF binary signatures", () => {
      const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
      const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
      const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
      const gif = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0, 0, 0, 0, 0, 0]);

      expect(detectImageMimeFromBytes(jpeg)).toBe("image/jpeg");
      expect(detectImageMimeFromBytes(png)).toBe("image/png");
      expect(detectImageMimeFromBytes(webp)).toBe("image/webp");
      expect(detectImageMimeFromBytes(gif)).toBe("image/gif");
    });

    it("rejects spoofed SVG or HTML payloads disguised as images", () => {
      const fakeSvg = new TextEncoder().encode("<svg onload=alert(1)></svg>");
      expect(detectImageMimeFromBytes(fakeSvg)).toBeNull();
    });
  });

  describe("checkRateLimit", () => {
    it("allows requests within limit and blocks once exceeded", () => {
      const key = `test-rate-${Date.now()}`;
      resetRateLimitKey(key);

      expect(checkRateLimit({ key, limit: 2, windowMs: 60_000 }).allowed).toBe(
        true,
      );
      expect(checkRateLimit({ key, limit: 2, windowMs: 60_000 }).allowed).toBe(
        true,
      );

      const blocked = checkRateLimit({ key, limit: 2, windowMs: 60_000 });
      expect(blocked.allowed).toBe(false);
      expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    });
  });
});
