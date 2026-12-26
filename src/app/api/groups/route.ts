import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { groupRooms } from "@/db/schema/newYear";
import {
  createGroupRoomSchema,
  generateRoomCode,
  getClientIp,
} from "@/lib/newyear/validation";
import { checkDistributedRateLimit } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = await checkDistributedRateLimit({
      key: `groups:create:${ip}`,
      limit: 15,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many rooms created. Please wait a moment." },
        { status: 429 },
      );
    }

    const body: unknown = await request.json();
    const parsed = createGroupRoomSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid room details." },
        { status: 400 },
      );
    }

    const code = generateRoomCode();
    const db = getDb();
    const [room] = await db
      .insert(groupRooms)
      .values({
        code,
        title: parsed.data.title,
        hostName: parsed.data.hostName,
        kind: parsed.data.kind,
      })
      .returning({
        id: groupRooms.id,
        code: groupRooms.code,
        kind: groupRooms.kind,
        title: groupRooms.title,
        hostName: groupRooms.hostName,
        createdAt: groupRooms.createdAt,
      });

    return NextResponse.json({ room, entries: [] }, { status: 201 });
  } catch (error) {
    console.error("[groups POST]", error);
    return NextResponse.json(
      { error: "Unable to create celebration room." },
      { status: 500 },
    );
  }
}
