import { NextResponse } from "next/server";
import {
  createGiftUnlockToken,
  getUnlockCookieOptions,
} from "@/lib/gifts/cookies";
import { unlockGiftSchema } from "@/lib/gifts/schema";
import { verifyGiftPasscode } from "@/lib/gifts/service";
import { checkDistributedRateLimit } from "@/lib/security/rateLimit";
import { toErrorResponse } from "@/lib/utils/errors";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

    const [ipRate, slugRate] = await Promise.all([
      checkDistributedRateLimit({
        key: `unlock:${slug}:${ip}`,
        limit: 5,
        windowMs: 15 * 60 * 1000,
      }),
      checkDistributedRateLimit({
        key: `unlock-slug:${slug}`,
        limit: 25,
        windowMs: 15 * 60 * 1000,
      }),
    ]);

    const rate = !ipRate.allowed ? ipRate : slugRate;

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "TOO_MANY_ATTEMPTS",
            message:
              "Too many incorrect passcode attempts. Please wait a few minutes before trying again.",
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const body: unknown = await request.json();
    const { passcode } = unlockGiftSchema.parse(body);

    const matched = await verifyGiftPasscode(slug, passcode);
    if (!matched) {
      return NextResponse.json(
        {
          error: {
            code: "INVALID_PASSCODE",
            message: "Unable to unlock this keepsake. Please check the passcode.",
          },
        },
        { status: 401 },
      );
    }

    const token = createGiftUnlockToken(slug);
    const response = NextResponse.json({ unlocked: true }, { status: 200 });
    response.cookies.set({
      ...getUnlockCookieOptions(slug),
      value: token,
    });
    return response;
  } catch (error) {
    return toErrorResponse(error);
  }
}
