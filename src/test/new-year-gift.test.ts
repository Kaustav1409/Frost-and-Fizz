// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  calculateCountdown,
  getDefaultTargetYear,
  pad2,
} from "@/lib/countdown/newYearCountdown";
import {
  createCapsuleSchema,
  createGroupEntrySchema,
  createGroupRoomSchema,
  createResolutionSchema,
  createWishSchema,
  generateRoomCode,
  generateSafeSlug,
  roomCodeSchema,
  slugSchema,
  uuidSchema,
} from "@/lib/newyear/validation";
import { FRAME_CATEGORIES, NEW_YEAR_FRAMES } from "@/lib/social/frameCatalog";

describe("New Year Countdown Math", () => {
  it("calculates exact remaining time before midnight Jan 1 2027 UTC", () => {
    const now = Date.UTC(2026, 11, 31, 22, 30, 15); // 1h 29m 45s left
    const res = calculateCountdown(2027, now, "UTC");
    expect(res.isMidnightArrived).toBe(false);
    expect(res.days).toBe(0);
    expect(res.hours).toBe(1);
    expect(res.minutes).toBe(29);
    expect(res.seconds).toBe(45);
    expect(res.progressPercent).toBeGreaterThan(99);
  });

  it("switches cleanly to post-midnight celebration state at/after midnight", () => {
    const now = Date.UTC(2027, 0, 1, 0, 0, 5);
    const res = calculateCountdown(2027, now, "UTC");
    expect(res.isMidnightArrived).toBe(true);
    expect(res.days).toBe(0);
    expect(res.hours).toBe(0);
    expect(res.minutes).toBe(0);
    expect(res.seconds).toBe(0);
    expect(res.progressPercent).toBe(100);
  });

  it("defaults target year to 2027 during late 2026 and rolls forward after Jan 7 2027", () => {
    expect(getDefaultTargetYear(new Date("2026-12-26T12:00:00Z"))).toBe(2027);
    expect(getDefaultTargetYear(new Date("2027-01-03T12:00:00Z"))).toBe(2027);
    expect(getDefaultTargetYear(new Date("2027-02-01T12:00:00Z"))).toBe(2028);
  });

  it("pads single-digit timer segments safely", () => {
    expect(pad2(4)).toBe("04");
    expect(pad2(12)).toBe("12");
    expect(pad2(-3)).toBe("00");
  });
});

describe("New Year Validation & Security Schemas", () => {
  it("sanitizes control characters and rejects empty wishes", () => {
    const ok = createWishSchema.parse({
      category: "2027",
      message: "  Happy\u0000 2027!  ",
      isAnonymous: true,
    });
    expect(ok.message).toBe("Happy 2027!");
    expect(createWishSchema.safeParse({ category: "2027", message: "a" }).success).toBe(false);
    expect(createWishSchema.safeParse({ category: "Christmas", message: "Hello!" }).success).toBe(false);
  });

  it("validates capsule payloads and enforces name limits", () => {
    const ok = createCapsuleSchema.safeParse({
      recipientName: "Maya",
      senderName: "Alex",
      reflection: "Great year",
      memories: ["Trip to Kyoto"],
      achievements: ["Shipped v1"],
      predictions: ["Big 2027"],
      revealAt: "2027-01-01T00:00:00.000Z",
    });
    expect(ok.success).toBe(true);
    expect(createCapsuleSchema.safeParse({ recipientName: "", senderName: "Alex" }).success).toBe(false);
  });

  it("validates resolution boards and group rooms", () => {
    expect(
      createResolutionSchema.safeParse({
        ownerName: "Maya",
        year: 2027,
        goals: [{ id: "1", category: "Learning", title: "Read 12 books", done: false }],
      }).success,
    ).toBe(true);

    expect(
      createGroupRoomSchema.safeParse({
        title: "Midnight Crew",
        hostName: "Alex",
        kind: "wish_room",
      }).success,
    ).toBe(true);

    expect(
      createGroupEntrySchema.safeParse({
        authorName: "Sam",
        message: "Cheers to 2027!",
      }).success,
    ).toBe(true);
  });

  it("generates cryptographically random safe slugs and room codes", () => {
    const s1 = generateSafeSlug("cap");
    const s2 = generateSafeSlug("cap");
    expect(s1).not.toBe(s2);
    expect(slugSchema.safeParse(s1).success).toBe(true);

    const code = generateRoomCode();
    expect(code).toMatch(/^NY27-[A-Z0-9]{6}$/);
    expect(roomCodeSchema.safeParse(code).success).toBe(true);
    expect(uuidSchema.safeParse("not-a-uuid").success).toBe(false);
    expect(slugSchema.safeParse("../etc/passwd").success).toBe(false);
  });
});

describe("Phase 5 — 16 Designer New Year Frame Catalog", () => {
  it("contains exactly 16 unique frames spanning all 4 categories", () => {
    expect(NEW_YEAR_FRAMES).toHaveLength(16);
    const ids = new Set(NEW_YEAR_FRAMES.map((f) => f.id));
    expect(ids.size).toBe(16);
    for (const cat of FRAME_CATEGORIES) {
      expect(NEW_YEAR_FRAMES.filter((f) => f.category === cat).length).toBe(4);
    }
  });
});
