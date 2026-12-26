import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { wishWallEntries } from "@/db/schema/newYear";
import {
  WISH_CATEGORIES,
  createWishSchema,
  getClientIp,
} from "@/lib/newyear/validation";
import { checkDistributedRateLimit } from "@/lib/security/rateLimit";
import { sanitizeUserText } from "@/lib/security/sanitize";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const category = url.searchParams.get("category");
    const db = getDb();

    const isFiltered =
      category &&
      category !== "All" &&
      (WISH_CATEGORIES as readonly string[]).includes(category);

    const rows = await db
      .select({
        id: wishWallEntries.id,
        category: wishWallEntries.category,
        displayName: wishWallEntries.displayName,
        isAnonymous: wishWallEntries.isAnonymous,
        message: wishWallEntries.message,
        likesCount: wishWallEntries.likesCount,
        createdAt: wishWallEntries.createdAt,
      })
      .from(wishWallEntries)
      .where(
        isFiltered
          ? and(
              eq(wishWallEntries.status, "visible"),
              eq(wishWallEntries.category, category),
            )
          : eq(wishWallEntries.status, "visible"),
      )
      .orderBy(desc(wishWallEntries.createdAt))
      .limit(100);

    return NextResponse.json({ entries: rows });
  } catch (error) {
    console.error("[wish-wall GET]", error);
    return NextResponse.json(
      { error: "Unable to load wishes right now." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = await checkDistributedRateLimit({
      key: `wish-wall:post:${ip}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many wishes submitted. Please try again shortly." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const body: unknown = await request.json();
    const parsed = createWishSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid wish." },
        { status: 400 },
      );
    }

    const { category, isAnonymous, message } = parsed.data;
    const displayName = isAnonymous
      ? "Anonymous"
      : sanitizeUserText(parsed.data.displayName, 80) || "Well-Wisher";

    const db = getDb();
    const [created] = await db
      .insert(wishWallEntries)
      .values({
        category,
        displayName,
        isAnonymous,
        message,
        status: "visible",
      })
      .returning({
        id: wishWallEntries.id,
        category: wishWallEntries.category,
        displayName: wishWallEntries.displayName,
        isAnonymous: wishWallEntries.isAnonymous,
        message: wishWallEntries.message,
        likesCount: wishWallEntries.likesCount,
        createdAt: wishWallEntries.createdAt,
      });

    return NextResponse.json({ entry: created }, { status: 201 });
  } catch (error) {
    console.error("[wish-wall POST]", error);
    return NextResponse.json(
      { error: "Unable to save your wish right now." },
      { status: 500 },
    );
  }
}
