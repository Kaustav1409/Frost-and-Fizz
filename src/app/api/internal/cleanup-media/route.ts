import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";
import { checkDistributedRateLimit } from "@/lib/security/rateLimit";
import { runOrphanMediaCleanup } from "@/lib/storage/cleanup";
import { toErrorResponse } from "@/lib/utils/errors";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

function isAuthorizedCronRequest(request: Request, secret: string): boolean {
  const authHeader = request.headers.get("authorization") ?? "";
  const prefix = "Bearer ";
  if (!authHeader.startsWith(prefix)) return false;
  const provided = Buffer.from(authHeader.slice(prefix.length), "utf8");
  const expected = Buffer.from(secret, "utf8");
  if (provided.length !== expected.length) return false;
  return timingSafeEqual(provided, expected);
}

async function handleCleanup(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    const rate = await checkDistributedRateLimit({
      key: `cleanup:${ip}`,
      limit: 6,
      windowMs: 60 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: { code: "RATE_LIMITED", message: "Too many requests." } },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const cronSecret = getServerEnv().CRON_SECRET;
    if (!cronSecret) {
      return NextResponse.json(
        {
          error: {
            code: "CRON_NOT_CONFIGURED",
            message: "Cleanup endpoint is disabled until CRON_SECRET is set.",
          },
        },
        { status: 503 },
      );
    }

    if (!isAuthorizedCronRequest(request, cronSecret)) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Unauthorized." } },
        { status: 401 },
      );
    }

    const url = new URL(request.url);
    const dryRunParam = url.searchParams.get("dryRun");
    // Fail-safe default: dry-run unless explicitly passed dryRun=false
    const dryRun = dryRunParam !== "false";

    const stats = await runOrphanMediaCleanup({ dryRun });
    return NextResponse.json(stats, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(request: Request) {
  return handleCleanup(request);
}

export async function GET(request: Request) {
  return handleCleanup(request);
}
