import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { memoryCapsules } from "@/db/schema/newYear";
import {
  createCapsuleSchema,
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
      key: `capsule:post:${ip}`,
      limit: 15,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many capsules created. Please try again later." },
        { status: 429 },
      );
    }

    const body: unknown = await request.json();
    const parsed = createCapsuleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid capsule data." },
        { status: 400 },
      );
    }

    const slug = generateSafeSlug("cap");
    const revealAt = parsed.data.revealAt
      ? new Date(parsed.data.revealAt)
      : null;

    const db = getDb();
    const [created] = await db
      .insert(memoryCapsules)
      .values({
        slug,
        recipientName: parsed.data.recipientName,
        senderName: parsed.data.senderName,
        reflection: parsed.data.reflection,
        memoriesJson: parsed.data.memories.filter(Boolean),
        achievementsJson: parsed.data.achievements.filter(Boolean),
        predictionsJson: parsed.data.predictions.filter(Boolean),
        revealAt,
      })
      .returning({
        slug: memoryCapsules.slug,
        recipientName: memoryCapsules.recipientName,
        senderName: memoryCapsules.senderName,
        revealAt: memoryCapsules.revealAt,
        createdAt: memoryCapsules.createdAt,
      });

    return NextResponse.json(
      { capsule: created, path: `/capsule?slug=${slug}` },
      { status: 201 },
    );
  } catch (error) {
    console.error("[capsules POST]", error);
    return NextResponse.json(
      { error: "Unable to save memory capsule right now." },
      { status: 500 },
    );
  }
}
