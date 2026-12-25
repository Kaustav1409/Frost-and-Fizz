import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  getUnlockCookieName,
  isGiftUnlockedByCookie,
} from "@/lib/gifts/cookies";
import {
  deleteGiftByEditToken,
  getPublicGiftBySlug,
  updateGiftByEditToken,
} from "@/lib/gifts/service";
import { checkDistributedRateLimit } from "@/lib/security/rateLimit";
import { AppError, toErrorResponse } from "@/lib/utils/errors";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const cookieStore = await cookies();
    const unlockCookie = cookieStore.get(getUnlockCookieName(slug))?.value;
    const isUnlocked = isGiftUnlockedByCookie(slug, unlockCookie);

    const result = await getPublicGiftBySlug(slug, {
      isUnlocked,
      recordView: false,
    });

    if (result.state === "not_found") {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Gift not found." } },
        { status: 404 },
      );
    }

    return NextResponse.json(result, {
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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    const rate = await checkDistributedRateLimit({
      key: `gift-edit:${slug}:${ip}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "RATE_LIMITED",
            message: "Too many edit requests. Please wait a few minutes.",
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const editToken = request.headers.get("x-gift-edit-token") ?? "";
    if (!editToken) {
      throw new AppError({
        code: "UNAUTHORIZED",
        statusCode: 401,
        message: "Missing x-gift-edit-token header.",
      });
    }

    const body: unknown = await request.json();
    const updated = await updateGiftByEditToken(slug, editToken, body);
    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    const rate = await checkDistributedRateLimit({
      key: `gift-delete:${slug}:${ip}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "RATE_LIMITED",
            message: "Too many delete requests. Please wait a few minutes.",
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const editToken = request.headers.get("x-gift-edit-token") ?? "";
    if (!editToken) {
      throw new AppError({
        code: "UNAUTHORIZED",
        statusCode: 401,
        message: "Missing x-gift-edit-token header.",
      });
    }

    const result = await deleteGiftByEditToken(slug, editToken);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
