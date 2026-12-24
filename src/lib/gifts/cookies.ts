import { getServerEnv } from "@/lib/env";
import { signGiftAccessToken, verifyGiftAccessToken } from "@/lib/security";

export function getUnlockCookieName(slug: string): string {
  const safeSlug = slug.replace(/[^A-Za-z0-9_-]/g, "");
  return `ff_unlock_${safeSlug.slice(0, 24)}`;
}

function getSigningSecret(): string {
  const env = getServerEnv();
  if (!env.GIFT_ACCESS_TOKEN_SECRET) {
    throw new Error(
      "GIFT_ACCESS_TOKEN_SECRET must be configured (minimum 32 characters).",
    );
  }
  return env.GIFT_ACCESS_TOKEN_SECRET;
}

export function createGiftUnlockToken(slug: string): string {
  return signGiftAccessToken(slug, getSigningSecret(), 60 * 60 * 24);
}

export function isGiftUnlockedByCookie(
  slug: string,
  cookieValue: string | undefined,
): boolean {
  if (!cookieValue) return false;
  try {
    return verifyGiftAccessToken(cookieValue, slug, getSigningSecret());
  } catch {
    return false;
  }
}

export function getUnlockCookieOptions(slug: string) {
  return {
    name: getUnlockCookieName(slug),
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24,
  };
}
