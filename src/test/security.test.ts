import { describe, expect, it } from "vitest";
import {
  generateEditToken,
  generateGiftSlug,
  hashPasscode,
  isSafeHttpUrl,
  sanitizeUserText,
  signGiftAccessToken,
  verifyGiftAccessToken,
  verifyPasscode,
  verifyTokenHash,
} from "@/lib/security";

describe("Security Foundation", () => {
  describe("scrypt passcode hashing", () => {
    it("hashes passcodes with unique random salts and verifies accurately", () => {
      const hashA = hashPasscode("winter-2026");
      const hashB = hashPasscode("winter-2026");

      expect(hashA).not.toBe("winter-2026");
      expect(hashA).not.toBe(hashB);
      expect(hashA.startsWith("scrypt$")).toBe(true);
      expect(verifyPasscode("winter-2026", hashA)).toBe(true);
      expect(verifyPasscode("wrong-passcode", hashA)).toBe(false);
    });

    it("rejects passcodes shorter than 4 characters", () => {
      expect(() => hashPasscode("123")).toThrow();
    });
  });

  describe("cryptographic slugs & tokens", () => {
    it("generates unique 128-bit URL-safe gift slugs", () => {
      const slugA = generateGiftSlug();
      const slugB = generateGiftSlug();

      expect(slugA).not.toBe(slugB);
      expect(slugA.length).toBeGreaterThanOrEqual(20);
      expect(slugA).toMatch(/^[A-Za-z0-9_-]+$/);
    });

    it("generates and verifies SHA-256 sender edit tokens", () => {
      const { token, tokenHash } = generateEditToken();

      expect(token).not.toBe(tokenHash);
      expect(verifyTokenHash(token, tokenHash)).toBe(true);
      expect(verifyTokenHash("tampered-token", tokenHash)).toBe(false);
    });

    it("signs and verifies gift unlock tokens and rejects tampered or wrong-slug tokens", () => {
      const secret = "a-very-secure-test-signing-secret-32-chars-min";
      const token = signGiftAccessToken("slug-abc-123", secret, 60);

      expect(verifyGiftAccessToken(token, "slug-abc-123", secret)).toBe(true);
      expect(verifyGiftAccessToken(token, "other-slug", secret)).toBe(false);
      expect(verifyGiftAccessToken(`${token}x`, "slug-abc-123", secret)).toBe(
        false,
      );
    });

    it("rejects expired unlock tokens", () => {
      const secret = "a-very-secure-test-signing-secret-32-chars-min";
      const expired = signGiftAccessToken("slug-expired", secret, -10);

      expect(verifyGiftAccessToken(expired, "slug-expired", secret)).toBe(false);
    });
  });

  describe("input sanitization & URL validation", () => {
    it("strips control characters while preserving newlines", () => {
      const cleaned = sanitizeUserText("  Merry\u0000 Christmas\nWith love\u0007  ");
      expect(cleaned).toBe("Merry Christmas\nWith love");
    });

    it("allows http(s) URLs and blocks javascript/data XSS vectors", () => {
      expect(isSafeHttpUrl("https://frostandfizz.com/g/abc")).toBe(true);
      expect(isSafeHttpUrl("http://localhost:3000")).toBe(true);
      expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
      expect(isSafeHttpUrl("data:text/html,<script>alert(1)</script>")).toBe(
        false,
      );
    });
  });
});
