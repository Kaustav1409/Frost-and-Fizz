// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getRuntimeEnvironment,
  getStorageEndpointHost,
  resetEnvCacheForTesting,
} from "@/lib/env";

const mockSend = vi.fn();
const mockSelect = vi.fn();
const mockDelete = vi.fn();

vi.mock("@/lib/storage", () => ({
  getStorageClient: () => ({
    client: { send: mockSend },
    bucket: "gift-media-preview",
  }),
}));

vi.mock("@/db", () => ({
  getDb: () => ({
    select: mockSelect,
    delete: mockDelete,
  }),
}));

const ORIGINAL_ENV = process.env;

describe("Phase 9.3C — Preview & Production Environment Isolation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...ORIGINAL_ENV };
    resetEnvCacheForTesting();
  });

  afterEach(() => {
    process.env = ORIGINAL_ENV;
    resetEnvCacheForTesting();
  });

  it("reports VERCEL_ENV when set and falls back safely to NODE_ENV", () => {
    process.env.VERCEL_ENV = "preview";
    expect(getRuntimeEnvironment()).toBe("preview");

    resetEnvCacheForTesting();
    process.env.VERCEL_ENV = "production";
    expect(getRuntimeEnvironment()).toBe("production");

    resetEnvCacheForTesting();
    delete process.env.VERCEL_ENV;
    (process.env as Record<string, string | undefined>).NODE_ENV = "development";
    expect(getRuntimeEnvironment()).toBe("development");
  });

  it("extracts only the storage hostname without exposing credentials or paths", () => {
    process.env.AWS_ENDPOINT_URL_S3 =
      "https://br-small-leaf-bi6cp7f3.storage.c-5.ap-southeast-1.aws.neon.tech/some/path?token=secret";
    expect(getStorageEndpointHost()).toBe(
      "br-small-leaf-bi6cp7f3.storage.c-5.ap-southeast-1.aws.neon.tech",
    );

    resetEnvCacheForTesting();
    delete process.env.AWS_ENDPOINT_URL_S3;
    expect(getStorageEndpointHost()).toBeNull();
  });

  it("rejects GET /api/media/[id] when asset.bucket does not match configured bucket", async () => {
    const assetId = "11111111-1111-4111-8111-111111111111";
    mockSelect.mockReturnValueOnce({
      from: () => ({
        where: () => ({
          limit: async () => [
            {
              id: assetId,
              giftId: null,
              bucket: "gift-media-production",
              objectKey: "gifts/unassigned/photo/prod.png",
              mimeType: "image/png",
              status: "uploaded",
            },
          ],
        }),
      }),
    });

    const { GET } = await import("@/app/api/media/[id]/route");
    const res = await GET(new Request("http://localhost/api/media/" + assetId), {
      params: Promise.resolve({ id: assetId }),
    });

    expect(res.status).toBe(403);
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("rejects DELETE /api/media/[id] when asset.bucket does not match configured bucket", async () => {
    const assetId = "22222222-2222-4222-8222-222222222222";
    mockSelect.mockReturnValueOnce({
      from: () => ({
        where: () => ({
          limit: async () => [
            {
              id: assetId,
              giftId: null,
              bucket: "gift-media-production",
              objectKey: "gifts/unassigned/photo/prod.png",
              mimeType: "image/png",
              status: "uploaded",
            },
          ],
        }),
      }),
    });

    const { DELETE } = await import("@/app/api/media/[id]/route");
    const res = await DELETE(
      new Request("http://localhost/api/media/" + assetId, {
        method: "DELETE",
      }),
      {
        params: Promise.resolve({ id: assetId }),
      },
    );

    expect(res.status).toBe(403);
    expect(mockSend).not.toHaveBeenCalled();
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("returns non-secret environment and storage host from GET /api/health", async () => {
    process.env.VERCEL_ENV = "preview";
    process.env.DATABASE_URL = "postgres://fake-user:super-secret@host/db";
    process.env.AWS_ACCESS_KEY_ID = "nak_live_secret_access_key";
    process.env.AWS_SECRET_ACCESS_KEY = "super_secret_s3_key_value";
    process.env.AWS_ENDPOINT_URL_S3 =
      "https://br-small-leaf-bi6cp7f3.storage.c-5.ap-southeast-1.aws.neon.tech";
    process.env.NEON_STORAGE_BUCKET = "gift-media";
    process.env.GIFT_ACCESS_TOKEN_SECRET = "a".repeat(64);
    resetEnvCacheForTesting();

    const { GET } = await import("@/app/api/health/route");
    const res = await GET();
    const raw = await res.text();
    const body = JSON.parse(raw);

    expect(body.environment).toBe("preview");
    expect(body.services.objectStorage.bucket).toBe("gift-media");
    expect(body.services.objectStorage.endpointHost).toBe(
      "br-small-leaf-bi6cp7f3.storage.c-5.ap-southeast-1.aws.neon.tech",
    );
    expect(raw).not.toContain("super-secret");
    expect(raw).not.toContain("nak_live_secret_access_key");
    expect(raw).not.toContain("super_secret_s3_key_value");
    expect(raw).not.toContain("a".repeat(32));
  });
});
