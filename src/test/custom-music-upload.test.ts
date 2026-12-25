import { describe, expect, it } from "vitest";
import { MUSIC_TRACKS, getMusicTrackById } from "@/lib/creator/catalog";
import { detectAudioMimeFromBytes } from "@/lib/storage/magicBytes";
import { MAX_FILE_BYTES, mediaUploadRequestSchema } from "@/lib/storage/validation";

describe("Custom Music Upload — Magic Bytes, Limits & Catalog", () => {
  it("detects genuine MP3 (ID3 and raw frame sync), WAV, and M4A audio signatures", () => {
    const mp3Id3 = new Uint8Array([
      0x49, 0x44, 0x33, 0x03, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    ]);
    expect(detectAudioMimeFromBytes(mp3Id3)).toBe("audio/mpeg");

    const mp3Sync = new Uint8Array([
      0xff, 0xfb, 0x90, 0x64, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    ]);
    expect(detectAudioMimeFromBytes(mp3Sync)).toBe("audio/mpeg");

    const wav = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x41, 0x56, 0x45,
    ]);
    expect(detectAudioMimeFromBytes(wav)).toBe("audio/wav");

    const m4a = new Uint8Array([
      0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x4d, 0x34, 0x41, 0x20,
    ]);
    expect(detectAudioMimeFromBytes(m4a)).toBe("audio/mp4");
  });

  it("rejects spoofed executable, PNG, and truncated buffers", () => {
    const exe = new Uint8Array([
      0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00, 0x04, 0x00, 0x00, 0x00,
    ]);
    expect(detectAudioMimeFromBytes(exe)).toBeNull();

    const png = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    expect(detectAudioMimeFromBytes(png)).toBeNull();

    expect(detectAudioMimeFromBytes(new Uint8Array([0x49, 0x44, 0x33]))).toBeNull();
  });

  it("enforces 10 MB limit and allowed audio MIME types", () => {
    expect(MAX_FILE_BYTES.audio).toBe(10 * 1024 * 1024);

    const valid = mediaUploadRequestSchema.safeParse({
      mediaKind: "audio",
      mimeType: "audio/mpeg",
      byteSize: 2 * 1024 * 1024,
      originalFilename: "song.mp3",
    });
    expect(valid.success).toBe(true);

    const oversized = mediaUploadRequestSchema.safeParse({
      mediaKind: "audio",
      mimeType: "audio/mpeg",
      byteSize: 11 * 1024 * 1024,
    });
    expect(oversized.success).toBe(false);

    const badMime = mediaUploadRequestSchema.safeParse({
      mediaKind: "audio",
      mimeType: "application/x-msdownload",
      byteSize: 1024,
    });
    expect(badMime.success).toBe(false);
  });

  it("exposes all 3 bundled Christmas tracks, Upload Your Own Music, and No Background Music", () => {
    expect(MUSIC_TRACKS.map((t) => t.id)).toEqual([
      "we-wish-you-a-merry-christmas",
      "sugar-plum-fairy",
      "up-on-a-housetop",
      "custom",
      "none",
    ]);
    expect(getMusicTrackById("custom").label).toBe("Upload Your Own Music");
    expect(getMusicTrackById("none").src).toBeNull();
  });
});
