import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { resolutions } from "@/db/schema/newYear";
import {
  createResolutionSchema,
  generateSafeSlug,
  getClientIp,
} from "@/lib/newyear/validation";
import { checkDistributedRateLimit } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = await checkDistributedRateLimit({
      key: `resolutions:post:${ip}`,
      limit: 20,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many save requests. Please wait a moment." },
        { status: 429 },
      );
    }

    const body: unknown = await request.json();
    const parsed = createResolutionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid resolution board." },
        { status: 400 },
      );
    }

    const slug = generateSafeSlug("res");
    const db = getDb();
    const [created] = await db
      .insert(resolutions)
      .values({
        slug,
        ownerName: parsed.data.ownerName,
        year: parsed.data.year,
        goalsJson: parsed.data.goals,
      })
      .returning({
        slug: resolutions.slug,
        ownerName: resolutions.ownerName,
        year: resolutions.year,
        goalsJson: resolutions.goalsJson,
        createdAt: resolutions.createdAt,
      });

    return NextResponse.json(
      {
        board: {
          slug: created!.slug,
          ownerName: created!.ownerName,
          year: created!.year,
          goals: created!.goalsJson,
          createdAt: created!.createdAt.toISOString(),
        },
        path: `/resolutions?slug=${slug}`,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[resolutions POST]", error);
    return NextResponse.json(
      { error: "Unable to save resolution board right now." },
      { status: 500 },
    );
  }
}
