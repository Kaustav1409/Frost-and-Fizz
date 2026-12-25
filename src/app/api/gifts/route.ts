import { NextResponse } from "next/server";
import { publishGift } from "@/lib/gifts/service";
import { checkDistributedRateLimit } from "@/lib/security/rateLimit";
import { toErrorResponse } from "@/lib/utils/errors";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    const rate = await checkDistributedRateLimit({
      key: `publish:${ip}`,
      limit: 20,
      windowMs: 15 * 60 * 1000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "RATE_LIMITED",
            message: "Too many publish requests. Please wait a moment.",
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const body: unknown = await request.json();
    const published = await publishGift(body);

    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const forwardedProto =
      request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? "https";
    const origin = forwardedHost
      ? `${forwardedProto}://${forwardedHost}`
      : new URL(request.url).origin;
    const shareUrl = `${origin}/g/${published.slug}`;

    return NextResponse.json(
      {
        slug: published.slug,
        url: shareUrl,
        path: `/g/${published.slug}`,
        editToken: published.editToken,
        publishedAt: published.publishedAt,
      },
      { status: 201 },
    );
  } catch (error) {
    return toErrorResponse(error);
  }
}
