import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { resolutions } from "@/db/schema/newYear";
import {
  getClientIp,
  slugSchema,
  updateResolutionSchema,
} from "@/lib/newyear/validation";
import { checkDistributedRateLimit } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    if (!slugSchema.safeParse(slug).success) {
      return NextResponse.json({ error: "Invalid board link." }, { status: 400 });
    }

    const db = getDb();
    const [row] = await db
      .select()
      .from(resolutions)
      .where(eq(resolutions.slug, slug))
      .limit(1);

    if (!row) {
      return NextResponse.json(
        { error: "Resolution board not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        board: {
          slug: row.slug,
          ownerName: row.ownerName,
          year: row.year,
          goals: row.goalsJson,
          createdAt: row.createdAt.toISOString(),
        },
      },
      {
        headers: {
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      },
    );
  } catch (error) {
    console.error("[resolutions GET]", error);
    return NextResponse.json(
      { error: "Unable to load resolution board." },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    if (!slugSchema.safeParse(slug).success) {
      return NextResponse.json({ error: "Invalid board link." }, { status: 400 });
    }

    const ip = getClientIp(request);
    const rate = await checkDistributedRateLimit({
      key: `resolutions:patch:${ip}`,
      limit: 40,
      windowMs: 10 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many updates. Please wait briefly." },
        { status: 429 },
      );
    }

    const body: unknown = await request.json();
    const parsed = updateResolutionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update payload." },
        { status: 400 },
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(resolutions)
      .set({
        goalsJson: parsed.data.goals,
        ...(parsed.data.ownerName ? { ownerName: parsed.data.ownerName } : {}),
      })
      .where(eq(resolutions.slug, slug))
      .returning({
        slug: resolutions.slug,
        ownerName: resolutions.ownerName,
        year: resolutions.year,
        goalsJson: resolutions.goalsJson,
        createdAt: resolutions.createdAt,
      });

    if (!updated) {
      return NextResponse.json(
        { error: "Resolution board not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      board: {
        slug: updated.slug,
        ownerName: updated.ownerName,
        year: updated.year,
        goals: updated.goalsJson,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("[resolutions PATCH]", error);
    return NextResponse.json(
      { error: "Unable to update resolution board." },
      { status: 500 },
    );
  }
}
