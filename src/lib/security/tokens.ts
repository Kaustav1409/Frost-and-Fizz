import { createHash, createHmac, randomBytes, timingSafeEqual } from "crypto";

/**
 * Generates a 128-bit cryptographically random URL-safe slug for private gift URLs.
 * Resistant to sequential enumeration or brute-force guessing.
 */
export function generateGiftSlug(): string {
  return randomBytes(16).toString("base64url");
}

/**
 * Generates a 256-bit cryptographically random sender edit token.
 * Only its SHA-256 digest is persisted in the database.
 */
export function generateEditToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  return { token, tokenHash };
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function verifyTokenHash(candidateToken: string, storedHash: string): boolean {
  const candidateHash = Buffer.from(hashToken(candidateToken), "hex");
  const expectedHash = Buffer.from(storedHash, "hex");
  if (candidateHash.length !== expectedHash.length) {
    return false;
  }
  return timingSafeEqual(candidateHash, expectedHash);
}

/**
 * Creates a signed, expiring access token proving a recipient unlocked a
 * passcode-protected gift. Intended for HTTP-only SameSite=Lax cookies.
 */
export function signGiftAccessToken(
  giftSlug: string,
  secret: string,
  ttlSeconds = 60 * 60 * 24,
): string {
  if (secret.length < 32) {
    throw new Error("Signing secret must be at least 32 characters.");
  }
  const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${giftSlug}.${expiresAt}`;
  const signature = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export function verifyGiftAccessToken(
  token: string,
  expectedSlug: string,
  secret: string,
): boolean {
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [slug, expRaw, providedSig] = parts;
  if (!slug || !expRaw || !providedSig || slug !== expectedSlug) {
    return false;
  }

  const expiresAt = Number(expRaw);
  if (!Number.isFinite(expiresAt) || expiresAt < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const expectedSig = createHmac("sha256", secret)
    .update(`${slug}.${expRaw}`)
    .digest("base64url");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }

  return timingSafeEqual(providedBuf, expectedBuf);
}
