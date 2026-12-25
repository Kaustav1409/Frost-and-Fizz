import { DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { gifts, mediaAssets } from "@/db/schema";
import {
  getUnlockCookieName,
  isGiftUnlockedByCookie,
} from "@/lib/gifts/cookies";
import { checkDistributedRateLimit } from "@/lib/security/rateLimit";
import { getStorageClient } from "@/lib/storage";
import { toErrorResponse } from "@/lib/utils/errors";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    if (!UUID_REGEX.test(id)) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Media not found." } },
        { status: 404 },
      );
    }

    const db = getDb();
    const [asset] = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .limit(1);

    if (!asset || asset.status !== "uploaded") {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Media not found." } },
        { status: 404 },
      );
    }

    // If linked to a gift, enforce expiry, scheduled reveal, and passcode lock BEFORE streaming bytes.
    if (asset.giftId) {
      const [gift] = await db
        .select({
          slug: gifts.slug,
          status: gifts.status,
          passcodeHash: gifts.passcodeHash,
          expiresAt: gifts.expiresAt,
          scheduledRevealAt: gifts.scheduledRevealAt,
        })
        .from(gifts)
        .where(eq(gifts.id, asset.giftId))
        .limit(1);

      if (!gift || gift.status !== "published") {
        return NextResponse.json(
          { error: { code: "FORBIDDEN", message: "Media unavailable." } },
          { status: 403 },
        );
      }

      const now = Date.now();
      if (gift.expiresAt && gift.expiresAt.getTime() <= now) {
        return NextResponse.json(
          { error: { code: "EXPIRED", message: "This keepsake has expired." } },
          { status: 410 },
        );
      }

      if (gift.scheduledRevealAt && gift.scheduledRevealAt.getTime() > now) {
        return NextResponse.json(
          {
            error: {
              code: "SCHEDULED",
              message: "This keepsake is not yet open.",
            },
          },
          { status: 403 },
        );
      }

      if (gift.passcodeHash) {
        const cookieStore = await cookies();
        const unlockCookie = cookieStore.get(
          getUnlockCookieName(gift.slug),
        )?.value;
        if (!isGiftUnlockedByCookie(gift.slug, unlockCookie)) {
          return NextResponse.json(
            {
              error: {
                code: "LOCKED",
                message: "Passcode required to view this media.",
              },
            },
            { status: 403 },
          );
        }
      }
    }

    const { client, bucket } = getStorageClient();
    if (asset.bucket !== bucket) {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Media unavailable in this environment." } },
        { status: 403 },
      );
    }
    const res = await client.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: asset.objectKey,
      }),
    );

    const bodyBytes = await res.Body?.transformToByteArray();
    if (!bodyBytes) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Media content missing." } },
        { status: 404 },
      );
    }

    return new NextResponse(Buffer.from(bodyBytes), {
      status: 200,
      headers: {
        "Content-Type": asset.mimeType,
        "Content-Length": String(bodyBytes.byteLength),
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    const rate = await checkDistributedRateLimit({
      key: `media-delete:${ip}`,
      limit: 30,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: { code: "RATE_LIMITED", message: "Too many requests." } },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      );
    }

    const { id } = await context.params;
    if (!UUID_REGEX.test(id)) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Media not found." } },
        { status: 404 },
      );
    }

    const db = getDb();
    const [asset] = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .limit(1);

    // Only allow unauthenticated removal of unassigned (pre-publish) draft uploads.
    if (!asset || asset.giftId !== null) {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Cannot delete this asset." } },
        { status: 403 },
      );
    }

    const { client, bucket } = getStorageClient();
    if (asset.bucket !== bucket) {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Cannot delete this asset." } },
        { status: 403 },
      );
    }
    await client
      .send(
        new DeleteObjectCommand({
          Bucket: bucket,
          Key: asset.objectKey,
        }),
      )
      .catch(() => {});

    await db.delete(mediaAssets).where(eq(mediaAssets.id, asset.id));

    return NextResponse.json({ deleted: true }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
