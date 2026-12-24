/**
 * Strips ASCII control characters (preserving newlines and tabs) and trims
 * excess whitespace for safe storage and rendering of user-generated text.
 */
export function sanitizeUserText(input: string, maxLength = 5000): string {
  const cleaned = input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
  return cleaned.length > maxLength ? cleaned.slice(0, maxLength) : cleaned;
}

/**
 * Validates that an external URL uses http(s) only, blocking javascript:, data:,
 * and vbscript: URL injection vectors.
 */
export function isSafeHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
