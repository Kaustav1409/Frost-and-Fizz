// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { hashToken } from "@/lib/security";

const mockS3Send = vi.fn();
const mockSelect = vi.fn();
const mockInsert = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();
const mockCreatePresigned = vi.fn();

vi.mock("@/lib/storage", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/storage")>();
  return {
    ...actual,
    getStorageClient: () => ({
      client: { send: mockS3Send },
      bucket: "gift-media",
    }),
    createPresignedUploadUrl: (...args: unknown[]) =>
      mockCreatePresigned(...args),
  };
});

vi.mock("@/db", () => ({
  getDb: () => ({
    select: mockSelect,
    insert: mockInsert,
    update: mockUpdate,
    delete: mockDelete,
  }),
}));

const VALID_PNG_BYTES = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  0x49, 0x48, 0x44, 0x52,
]);

const FAKE_EXE_BYTES = new Uint8Array([
  0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00, 0x04, 0x00, 0x00, 0x00,
]);

function makeSelectReturning(rows: unknown[]) {
  return {
    from: () => ({
      where: () => ({
        limit: async () => rows,
      }),
    }),
  };
}

describe("Phase 9.4C — Direct Uploads, S-02 Bucket Guard & S-05 Publish Race", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("POST /api/media/presign creates a pending intent and returns a short-lived upload URL", async () => {
    const assetId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    mockCreatePresigned.mockResolvedValueOnce({
      uploadUrl: "https://preview.storage.neon.tech/gift-media/key?X-Amz-Signature=abc",
      objectKey: "gifts/unassigned/video/abc123.mp4",
      bucket: "gift-media",
      expiresInSeconds: 300,
    });
    mockInsert.mockReturnValueOnce({
      values: () => ({
        returning: async () => [
          { id: assetId, mimeType: "video/mp4", byteSize: 10 * 1024 * 1024 },
        ],
      }),
    });

    const { POST } = await import("@/app/api/media/presign/route");
    const res = await POST(
      new Request("http://localhost/api/media/presign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "10.0.0.1",
        },
        body: JSON.stringify({
          mediaKind: "video",
          mimeType: "video/mp4",
          byteSize: 10 * 1024 * 1024,
          originalFilename: "toast.mp4",
          bucket: "evil-bucket",
          giftId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        }),
      }),
    );

    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.assetId).toBe(assetId);
    expect(body.expiresInSeconds).toBe(300);
    expect(body.bucket).toBeUndefined();
    expect(mockCreatePresigned).toHaveBeenCalledWith({
      mediaKind: "video",
      mimeType: "video/mp4",
      byteSize: 10 * 1024 * 1024,
      originalFilename: "toast.mp4",
    });
  });

  it("POST /api/media/presign rejects oversized videos (>50 MB) and unsupported MIME types", async () => {
    const { POST } = await import("@/app/api/media/presign/route");

    const oversize = await POST(
      new Request("http://localhost/api/media/presign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "10.0.0.2",
        },
        body: JSON.stringify({
          mediaKind: "video",
          mimeType: "video/mp4",
          byteSize: 51 * 1024 * 1024,
        }),
      }),
    );
    expect(oversize.status).toBe(400);

    const badMime = await POST(
      new Request("http://localhost/api/media/presign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "10.0.0.3",
        },
        body: JSON.stringify({
          mediaKind: "photo",
          mimeType: "application/x-msdownload",
          byteSize: 1024,
        }),
      }),
    );
    expect(badMime.status).toBe(400);
  });

  it("POST /api/media/complete verifies size and PNG magic bytes and marks asset uploaded", async () => {
    const assetId = "11111111-1111-4111-8111-111111111111";
    mockSelect.mockReturnValueOnce(
      makeSelectReturning([
        {
          id: assetId,
          giftId: null,
          bucket: "gift-media",
          objectKey: "gifts/unassigned/photo/valid.png",
          mediaKind: "photo",
          mimeType: "image/png",
          byteSize: VALID_PNG_BYTES.byteLength,
          status: "pending",
          createdAt: new Date(),
        },
      ]),
    );
    mockS3Send
      .mockResolvedValueOnce({ ContentLength: VALID_PNG_BYTES.byteLength })
      .mockResolvedValueOnce({
        Body: { transformToByteArray: async () => VALID_PNG_BYTES },
      });
    mockUpdate.mockReturnValueOnce({
      set: () => ({
        where: () => ({
          returning: async () => [
            {
              id: assetId,
              objectKey: "gifts/unassigned/photo/valid.png",
              mimeType: "image/png",
              byteSize: VALID_PNG_BYTES.byteLength,
            },
          ],
        }),
      }),
    });

    const { POST } = await import("@/app/api/media/complete/route");
    const res = await POST(
      new Request("http://localhost/api/media/complete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "10.0.0.4",
        },
        body: JSON.stringify({ assetId }),
      }),
    );

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.assetId).toBe(assetId);
    expect(body.url).toBe(`/api/media/${assetId}`);
    expect(mockS3Send.mock.calls[0]?.[0]).toBeInstanceOf(HeadObjectCommand);
    expect(mockS3Send.mock.calls[1]?.[0]).toBeInstanceOf(GetObjectCommand);
  });

  it("POST /api/media/complete rejects spoofed magic bytes and deletes the uploaded object", async () => {
    const assetId = "22222222-2222-4222-8222-222222222222";
    mockSelect.mockReturnValueOnce(
      makeSelectReturning([
        {
          id: assetId,
          giftId: null,
          bucket: "gift-media",
          objectKey: "gifts/unassigned/photo/spoofed.png",
          mediaKind: "photo",
          mimeType: "image/png",
          byteSize: FAKE_EXE_BYTES.byteLength,
          status: "pending",
          createdAt: new Date(),
        },
      ]),
    );
    mockS3Send
      .mockResolvedValueOnce({ ContentLength: FAKE_EXE_BYTES.byteLength })
      .mockResolvedValueOnce({
        Body: { transformToByteArray: async () => FAKE_EXE_BYTES },
      })
      .mockResolvedValueOnce({});
    mockUpdate.mockReturnValueOnce({
      set: () => ({
        where: async () => undefined,
      }),
    });

    const { POST } = await import("@/app/api/media/complete/route");
    const res = await POST(
      new Request("http://localhost/api/media/complete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "10.0.0.5",
        },
        body: JSON.stringify({ assetId }),
      }),
    );

    expect(res.status).toBe(400);
    expect(mockS3Send.mock.calls[2]?.[0]).toBeInstanceOf(DeleteObjectCommand);
  });

  it("POST /api/media/complete is idempotent for already-uploaded assets and rejects expired/cross-bucket intents", async () => {
    const { POST } = await import("@/app/api/media/complete/route");
    const id = "33333333-3333-4333-8333-333333333333";

    // Idempotent retry
    mockSelect.mockReturnValueOnce(
      makeSelectReturning([
        {
          id,
          giftId: null,
          bucket: "gift-media",
          objectKey: "gifts/unassigned/photo/ok.png",
          mediaKind: "photo",
          mimeType: "image/png",
          byteSize: 120,
          status: "uploaded",
          createdAt: new Date(),
        },
      ]),
    );
    const okRetry = await POST(
      new Request("http://localhost/api/media/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.6" },
        body: JSON.stringify({ assetId: id }),
      }),
    );
    expect(okRetry.status).toBe(200);
    expect(mockS3Send).not.toHaveBeenCalled();

    // Cross-bucket mismatch
    mockSelect.mockReturnValueOnce(
      makeSelectReturning([
        {
          id,
          giftId: null,
          bucket: "other-prod-bucket",
          objectKey: "gifts/unassigned/photo/other.png",
          mediaKind: "photo",
          mimeType: "image/png",
          byteSize: 120,
          status: "pending",
          createdAt: new Date(),
        },
      ]),
    );
    const wrongBucket = await POST(
      new Request("http://localhost/api/media/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.7" },
        body: JSON.stringify({ assetId: id }),
      }),
    );
    expect(wrongBucket.status).toBe(403);

    // Expired intent (>5 min)
    mockSelect.mockReturnValueOnce(
      makeSelectReturning([
        {
          id,
          giftId: null,
          bucket: "gift-media",
          objectKey: "gifts/unassigned/photo/old.png",
          mediaKind: "photo",
          mimeType: "image/png",
          byteSize: 120,
          status: "pending",
          createdAt: new Date(Date.now() - 10 * 60 * 1000),
        },
      ]),
    );
    mockUpdate.mockReturnValueOnce({
      set: () => ({
        where: async () => undefined,
      }),
    });
    const expired = await POST(
      new Request("http://localhost/api/media/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.8" },
        body: JSON.stringify({ assetId: id }),
      }),
    );
    expect(expired.status).toBe(410);
  });

  it("S-02: deleteGiftByEditToken only deletes S3 objects belonging to the configured bucket", async () => {
    const editToken = "test-edit-token-value";
    mockSelect
      .mockReturnValueOnce(
        makeSelectReturning([
          { id: "gift-1", editTokenHash: hashToken(editToken) },
        ]),
      )
      .mockReturnValueOnce({
        from: () => ({
          where: async () => [
            { id: "a1", bucket: "gift-media", objectKey: "gifts/g1/photo/ok.png" },
            { id: "a2", bucket: "foreign-bucket", objectKey: "gifts/g1/photo/nope.png" },
          ],
        }),
      });
    mockS3Send.mockResolvedValue({});
    mockDelete.mockReturnValue({ where: async () => undefined });

    const { deleteGiftByEditToken } = await import("@/lib/gifts/service");
    const result = await deleteGiftByEditToken("slug-1", editToken);

    expect(result).toEqual({ deleted: true });
    expect(mockS3Send).toHaveBeenCalledTimes(1);
    const cmd = mockS3Send.mock.calls[0]?.[0] as DeleteObjectCommand;
    expect(cmd.input.Bucket).toBe("gift-media");
    expect(cmd.input.Key).toBe("gifts/g1/photo/ok.png");
  });

  it("S-05: publishGift rolls back the gift row when concurrent media linking returns fewer rows", async () => {
    const assetId = "44444444-4444-4444-8444-444444444444";
    mockSelect.mockReturnValueOnce({
      from: () => ({
        where: async () => [
          { id: assetId, status: "uploaded", giftId: null, bucket: "gift-media" },
        ],
      }),
    });
    mockInsert.mockReturnValueOnce({
      values: () => ({
        returning: async () => [
          {
            id: "new-gift-id",
            slug: "slug-race",
            createdAt: new Date(),
          },
        ],
      }),
    });
    // Simulate concurrent claim winning the race (0 rows updated)
    mockUpdate.mockReturnValueOnce({
      set: () => ({
        where: () => ({
          returning: async () => [],
        }),
      }),
    });
    mockDelete.mockReturnValueOnce({ where: async () => undefined });

    const { publishGift } = await import("@/lib/gifts/service");
    await expect(
      publishGift({
        occasion: "Christmas",
        templateId: "tree-of-appreciation",
        themeId: "midnight-evergreen",
        recipientName: "Ada",
        senderName: "Bob",
        recipientGreeting: "Dear Ada,",
        messageTitle: "Warmest Wishes",
        personalMessage: "Merry Christmas!",
        messageStyle: "regular",
        finalDedication: "Love, Bob",
        photos: [{ assetId, caption: "Tree" }],
        ornaments: [],
        addOns: [],
        customization: {
          snowfallIntensity: 35,
          ambientGlow: true,
          typography: "editorial",
          revealPace: "gentle",
          autoPlayStages: false,
          musicTrack: "none",
          musicStartOnTap: true,
          dedicationSignature: "Warmly",
          showReplayButton: true,
        },
        privacyMode: "anyone-with-link",
        allowReplay: true,
        allowDownload: true,
        allowReshare: false,
        deliveryMode: "send-now",
        enableExpiry: false,
      }),
    ).rejects.toThrow(/Expected to link 1 media assets, linked 0/i);

    expect(mockDelete).toHaveBeenCalledTimes(1);
  });
});
