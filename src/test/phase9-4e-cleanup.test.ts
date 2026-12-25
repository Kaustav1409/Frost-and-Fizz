// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { resetEnvCacheForTesting } from "@/lib/env";

const mockS3Send = vi.fn();
const mockSelect = vi.fn();
const mockDelete = vi.fn();
const mockExecute = vi.fn();

vi.mock("@/lib/storage/client", () => ({
  getStorageClient: () => ({
    client: { send: mockS3Send },
    bucket: "gift-media",
  }),
}));

vi.mock("@/db", () => ({
  getDb: () => ({
    select: mockSelect,
    delete: mockDelete,
    execute: mockExecute,
  }),
}));

const ORIGINAL_ENV = process.env;

describe("Phase 9.4E — Safe Orphan-Media Cleanup", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...ORIGINAL_ENV };
    process.env.VERCEL_ENV = "preview";
    process.env.CRON_SECRET = "c".repeat(32);
    resetEnvCacheForTesting();
  });

  afterEach(() => {
    process.env = ORIGINAL_ENV;
    resetEnvCacheForTesting();
  });

  it("rejects cleanup endpoint when CRON_SECRET is missing (503) or token is invalid (401)", async () => {
    const { POST } = await import("@/app/api/internal/cleanup-media/route");

    delete process.env.CRON_SECRET;
    resetEnvCacheForTesting();
    const unconfigured = await POST(
      new Request("http://localhost/api/internal/cleanup-media", {
        method: "POST",
        headers: { "x-forwarded-for": "10.1.0.1" },
      }),
    );
    expect(unconfigured.status).toBe(503);

    process.env.CRON_SECRET = "s".repeat(32);
    resetEnvCacheForTesting();
    const unauthorized = await POST(
      new Request("http://localhost/api/internal/cleanup-media", {
        method: "POST",
        headers: {
          "x-forwarded-for": "10.1.0.2",
          authorization: "Bearer wrong-secret",
        },
      }),
    );
    expect(unauthorized.status).toBe(401);
  });

  it("defaults to dryRun=true and performs zero DB or storage deletes", async () => {
    mockSelect.mockReturnValueOnce({
      from: () => ({
        where: () => ({
          limit: async () => [
            {
              id: "orphan-1",
              bucket: "gift-media",
              objectKey: "gifts/unassigned/photo/orphan-1.png",
              status: "uploaded",
              createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000),
            },
          ],
        }),
      }),
    });

    const { POST } = await import("@/app/api/internal/cleanup-media/route");
    const res = await POST(
      new Request("http://localhost/api/internal/cleanup-media", {
        method: "POST",
        headers: {
          "x-forwarded-for": "10.1.0.3",
          authorization: `Bearer ${"c".repeat(32)}`,
        },
      }),
    );

    expect(res.status).toBe(200);
    const stats = await res.json();
    expect(stats.dryRun).toBe(true);
    expect(stats.eligible).toBe(1);
    expect(stats.deletedDbRows).toBe(0);
    expect(stats.deletedStorageObjects).toBe(0);
    expect(mockDelete).not.toHaveBeenCalled();
    expect(mockS3Send).not.toHaveBeenCalled();
  });

  it("deletes claimed orphans, skips concurrent publish claims, and isolates storage errors", async () => {
    mockSelect.mockReturnValueOnce({
      from: () => ({
        where: () => ({
          limit: async () => [
            {
              id: "o-ok",
              bucket: "gift-media",
              objectKey: "gifts/unassigned/photo/ok.png",
              status: "uploaded",
              createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000),
            },
            {
              id: "o-raced",
              bucket: "gift-media",
              objectKey: "gifts/unassigned/photo/raced.png",
              status: "uploaded",
              createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000),
            },
            {
              id: "o-s3-fail",
              bucket: "gift-media",
              objectKey: "gifts/unassigned/photo/fail.png",
              status: "failed",
              createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000),
            },
          ],
        }),
      }),
    });

    mockDelete
      .mockReturnValueOnce({
        where: () => ({
          returning: async () => [
            { id: "o-ok", objectKey: "gifts/unassigned/photo/ok.png" },
          ],
        }),
      })
      .mockReturnValueOnce({
        where: () => ({
          // Concurrently claimed by publishGift
          returning: async () => [],
        }),
      })
      .mockReturnValueOnce({
        where: () => ({
          returning: async () => [
            { id: "o-s3-fail", objectKey: "gifts/unassigned/photo/fail.png" },
          ],
        }),
      });

    mockS3Send
      .mockResolvedValueOnce({})
      .mockRejectedValueOnce(new Error("S3 transient failure"));
    mockExecute.mockResolvedValueOnce({ rows: [{ key: "expired-1" }] });

    const { runOrphanMediaCleanup } = await import("@/lib/storage/cleanup");
    const stats = await runOrphanMediaCleanup({ dryRun: false });

    expect(stats.dryRun).toBe(false);
    expect(stats.deletedDbRows).toBe(2);
    expect(stats.deletedStorageObjects).toBe(1);
    expect(stats.skippedConcurrent).toBe(1);
    expect(stats.storageErrors).toBe(1);
    expect(stats.errors).toHaveLength(1);
    expect(stats.expiredRateLimitBucketsCleaned).toBe(1);
    expect(mockS3Send.mock.calls[0]?.[0]).toBeInstanceOf(DeleteObjectCommand);
  });
});
