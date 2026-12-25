// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { hashPasscode } from "@/lib/security";

const mockExecute = vi.fn();
const mockSelect = vi.fn();
const mockInsert = vi.fn();

vi.mock("@/db", () => ({
  getDb: () => ({
    execute: mockExecute,
    select: mockSelect,
    insert: mockInsert,
  }),
}));

vi.mock("@/lib/env", () => ({
  getRuntimeEnvironment: () => "preview",
  isDatabaseConfigured: () => true,
}));

describe("Phase 9.4D — Distributed Rate Limiting, PATCH/DELETE Protection & Scheduled Unlock Guard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("checkDistributedRateLimit allows within limit and blocks with retryAfterSeconds when exceeded", async () => {
    const futureIso = new Date(Date.now() + 60_000).toISOString();
    mockExecute
      .mockResolvedValueOnce({ rows: [{ count: 1, reset_at: futureIso }] })
      .mockResolvedValueOnce({ rows: [{ count: 6, reset_at: futureIso }] });

    const { checkDistributedRateLimit } = await import(
      "@/lib/security/rateLimit"
    );

    const first = await checkDistributedRateLimit({
      key: "unlock:slug-a:1.2.3.4",
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });
    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(4);

    const sixth = await checkDistributedRateLimit({
      key: "unlock:slug-a:1.2.3.4",
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });
    expect(sixth.allowed).toBe(false);
    expect(sixth.remaining).toBe(0);
    expect(sixth.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });

  it("checkDistributedRateLimit gracefully falls back to in-memory limiter if Postgres errors", async () => {
    mockExecute.mockRejectedValue(new Error("relation does not exist"));

    const { checkDistributedRateLimit } = await import(
      "@/lib/security/rateLimit"
    );

    const a = await checkDistributedRateLimit({
      key: "fallback-test-key",
      limit: 1,
      windowMs: 60_000,
    });
    const b = await checkDistributedRateLimit({
      key: "fallback-test-key",
      limit: 1,
      windowMs: 60_000,
    });
    expect(a.allowed).toBe(true);
    expect(b.allowed).toBe(false);
  });

  it("S-03: PATCH and DELETE /api/gifts/[slug] return 429 with Retry-After when rate-limited", async () => {
    const futureIso = new Date(Date.now() + 120_000).toISOString();
    mockExecute.mockResolvedValue({
      rows: [{ count: 11, reset_at: futureIso }],
    });

    const { PATCH, DELETE } = await import("@/app/api/gifts/[slug]/route");

    const patchRes = await PATCH(
      new Request("http://localhost/api/gifts/test-slug", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "9.9.9.9",
          "x-gift-edit-token": "wrong-token",
        },
        body: JSON.stringify({ recipientName: "Alice" }),
      }),
      { params: Promise.resolve({ slug: "test-slug" }) },
    );
    expect(patchRes.status).toBe(429);
    expect(patchRes.headers.get("Retry-After")).toBeTruthy();

    const delRes = await DELETE(
      new Request("http://localhost/api/gifts/test-slug", {
        method: "DELETE",
        headers: {
          "x-forwarded-for": "9.9.9.9",
          "x-gift-edit-token": "wrong-token",
        },
      }),
      { params: Promise.resolve({ slug: "test-slug" }) },
    );
    expect(delRes.status).toBe(429);
    expect(delRes.headers.get("Retry-After")).toBeTruthy();
  });

  it("S-04: verifyGiftPasscode rejects unlock before scheduledRevealAt even with the correct passcode", async () => {
    const passcode = "SecretWinter2026!";
    mockSelect.mockReturnValueOnce({
      from: () => ({
        where: () => ({
          limit: async () => [
            {
              id: "gift-scheduled-1",
              status: "published",
              passcodeHash: hashPasscode(passcode),
              scheduledRevealAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
              expiresAt: null,
            },
          ],
        }),
      }),
    });

    const { verifyGiftPasscode } = await import("@/lib/gifts/service");
    const matched = await verifyGiftPasscode("scheduled-slug", passcode);
    expect(matched).toBe(false);
    expect(mockInsert).not.toHaveBeenCalled();
  });
});
