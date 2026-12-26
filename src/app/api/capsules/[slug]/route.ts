import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { memoryCapsules } from "@/db/schema/newYear";
import { slugSchema } from "@/lib/newyear/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    if (!slugSchema.safeParse(slug).success) {
      return NextResponse.json({ error: "Invalid capsule link." }, { status: 400 });
    }

    const db = getDb();
    const [row] = await db
      .select()
      .from(memoryCapsules)
      .where(eq(memoryCapsules.slug, slug))
      .limit(1);

    if (!row) {
      return NextResponse.json({ error: "Capsule not found." }, { status: 404 });
    }

    // Scheduled reveal guard: never expose sealed capsule content early.
    if (row.revealAt && row.revealAt.getTime() > Date.now()) {
      return NextResponse.json(
        {
          locked: true,
          slug: row.slug,
          recipientName: row.recipientName,
          senderName: row.senderName,
          revealAt: row.revealAt.toISOString(),
        },
        {
          headers: {
            "Cache-Control": "no-store",
            "X-Robots-Tag": "noindex, nofollow",
          },
        },
      );
    }

    return NextResponse.json(
      {
        locked: false,
        capsule: {
          slug: row.slug,
          recipientName: row.recipientName,
          senderName: row.senderName,
          reflection: row.reflection,
          memories: row.memoriesJson,
          achievements: row.achievementsJson,
          predictions: row.predictionsJson,
          revealAt: row.revealAt ? row.revealAt.toISOString() : null,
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
    console.error("[capsules GET]", error);
    return NextResponse.json(
      { error: "Unable to load capsule right now." },
      { status: 500 },
    );
  }
}
