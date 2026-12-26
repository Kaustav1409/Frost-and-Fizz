import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { groupRoomEntries, groupRooms } from "@/db/schema/newYear";
import {
  createGroupEntrySchema,
  getClientIp,
  roomCodeSchema,
} from "@/lib/newyear/validation";
import { checkDistributedRateLimit } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  try {
    const raw = (await context.params).code.toUpperCase().trim();
    if (!roomCodeSchema.safeParse(raw).success) {
      return NextResponse.json({ error: "Invalid room code." }, { status: 400 });
    }

    const db = getDb();
    const [room] = await db
      .select({
        id: groupRooms.id,
        code: groupRooms.code,
        kind: groupRooms.kind,
        title: groupRooms.title,
        hostName: groupRooms.hostName,
        createdAt: groupRooms.createdAt,
      })
      .from(groupRooms)
      .where(eq(groupRooms.code, raw))
      .limit(1);

    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }

    const entries = await db
      .select({
        id: groupRoomEntries.id,
        authorName: groupRoomEntries.authorName,
        message: groupRoomEntries.message,
        createdAt: groupRoomEntries.createdAt,
      })
      .from(groupRoomEntries)
      .where(eq(groupRoomEntries.roomId, room.id))
      .orderBy(desc(groupRoomEntries.createdAt))
      .limit(100);

    return NextResponse.json(
      { room, entries },
      {
        headers: {
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      },
    );
  } catch (error) {
    console.error("[groups GET]", error);
    return NextResponse.json(
      { error: "Unable to load room right now." },
      { status: 500 },
    );
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> },
) {
  try {
    const raw = (await context.params).code.toUpperCase().trim();
    if (!roomCodeSchema.safeParse(raw).success) {
      return NextResponse.json({ error: "Invalid room code." }, { status: 400 });
    }

    const ip = getClientIp(request);
    const rate = await checkDistributedRateLimit({
      key: `groups:entry:${ip}`,
      limit: 30,
      windowMs: 10 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many messages posted. Please wait briefly." },
        { status: 429 },
      );
    }

    const body: unknown = await request.json();
    const parsed = createGroupEntrySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid message." },
        { status: 400 },
      );
    }

    const db = getDb();
    const [room] = await db
      .select({ id: groupRooms.id })
      .from(groupRooms)
      .where(eq(groupRooms.code, raw))
      .limit(1);

    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }

    const [entry] = await db
      .insert(groupRoomEntries)
      .values({
        roomId: room.id,
        authorName: parsed.data.authorName,
        message: parsed.data.message,
      })
      .returning({
        id: groupRoomEntries.id,
        authorName: groupRoomEntries.authorName,
        message: groupRoomEntries.message,
        createdAt: groupRoomEntries.createdAt,
      });

    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    console.error("[groups entry POST]", error);
    return NextResponse.json(
      { error: "Unable to post message right now." },
      { status: 500 },
    );
  }
}
