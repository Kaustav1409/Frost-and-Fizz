import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { wishWallEntries } from "@/db/schema/newYear";
import {
  getClientIp,
  uuidSchema,
  wishActionSchema,
} from "@/lib/newyear/validation";
import { checkDistributedRateLimit } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    if (!uuidSchema.safeParse(id).success) {
      return NextResponse.json({ error: "Invalid wish ID." }, { status: 400 });
    }

    const ip = getClientIp(request);
    const rate = await checkDistributedRateLimit({
      key: `wish-wall:action:${ip}`,
      limit: 40,
      windowMs: 10 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many actions. Please pause briefly." },
        { status: 429 },
      );
    }

    const body: unknown = await request.json();
    const parsed = wishActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid action." }, { status: 400 });
    }

    const db = getDb();

    if (parsed.data.action === "like") {
      const [updated] = await db
        .update(wishWallEntries)
        .set({ likesCount: sql`${wishWallEntries.likesCount} + 1` })
        .where(eq(wishWallEntries.id, id))
        .returning({
          id: wishWallEntries.id,
          likesCount: wishWallEntries.likesCount,
        });

      if (!updated) {
        return NextResponse.json({ error: "Wish not found." }, { status: 404 });
      }
      return NextResponse.json({ entry: updated });
    }

    // Report action: increment report_count and auto-flag at 3 reports
    const [updated] = await db
      .update(wishWallEntries)
      .set({
        reportCount: sql`${wishWallEntries.reportCount} + 1`,
        status: sql`CASE WHEN ${wishWallEntries.reportCount} + 1 >= 3 THEN 'flagged'::"public"."wish_wall_status" ELSE ${wishWallEntries.status} END`,
      })
      .where(eq(wishWallEntries.id, id))
      .returning({
        id: wishWallEntries.id,
        status: wishWallEntries.status,
      });

    if (!updated) {
      return NextResponse.json({ error: "Wish not found." }, { status: 404 });
    }
    return NextResponse.json({ entry: updated });
  } catch (error) {
    console.error("[wish-wall PATCH]", error);
    return NextResponse.json(
      { error: "Unable to update wish right now." },
      { status: 500 },
    );
  }
}
