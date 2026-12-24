import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

const SCRYPT_KEY_LENGTH = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 } as const;

/**
 * Hashes a gift passcode using Node's native scrypt with a random 16-byte salt.
 * Output format: `scrypt$<saltHex>$<derivedKeyHex>`
 * Passcodes are never stored in plaintext.
 */
export function hashPasscode(passcode: string): string {
  const normalized = passcode.trim();
  if (normalized.length < 4 || normalized.length > 64) {
    throw new Error("Passcode must be between 4 and 64 characters.");
  }
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(
    normalized,
    salt,
    SCRYPT_KEY_LENGTH,
    SCRYPT_OPTIONS,
  ).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

/**
 * Verifies a candidate passcode against a stored scrypt hash using
 * constant-time comparison to prevent timing side-channel attacks.
 */
export function verifyPasscode(candidate: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }

  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) {
    return false;
  }

  const expectedBuffer = Buffer.from(expectedHex, "hex");
  const actualBuffer = scryptSync(
    candidate.trim(),
    salt,
    expectedBuffer.length,
    SCRYPT_OPTIONS,
  );

  if (actualBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(actualBuffer, expectedBuffer);
}
