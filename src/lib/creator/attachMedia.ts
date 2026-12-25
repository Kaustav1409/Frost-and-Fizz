import type { CreatorPhoto, CreatorTemplateId, GiftCreatorState } from "./types";
import { createInitialCreatorState } from "./catalog";
import {
  uploadMediaFile,
  type UploadedMediaPayload,
} from "@/lib/storage/uploadClient";
import type { MediaKind } from "@/lib/storage/validation";

const DRAFT_STORAGE_KEY = "frost_and_fizz_creator_draft_v1";

export type UploadedMediaResult = UploadedMediaPayload;

/**
 * Uploads a generated Blob/File permanently to Neon Object Storage using the
 * hybrid uploader (direct presigned PUT for >4 MB, proxied POST for <=4 MB)
 * and attaches it directly to the Gift Creator Studio draft.
 */
export async function uploadAndAttachToGiftDraft(options: {
  blob: Blob;
  filename: string;
  mediaKind: MediaKind;
  caption: string;
  templateId?: CreatorTemplateId;
  recipientName?: string;
  senderName?: string;
  occasion?: string;
  onProgress?: (percent: number) => void;
}): Promise<UploadedMediaResult> {
  const file = new File([options.blob], options.filename, {
    type: options.blob.type || "image/png",
  });

  const uploaded = await uploadMediaFile({
    file,
    mediaKind: options.mediaKind,
    onProgress: options.onProgress,
  });

  // Merge permanently uploaded media into the local Creator Studio draft
  try {
    const base = createInitialCreatorState();
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    const existing = raw ? (JSON.parse(raw) as Partial<GiftCreatorState>) : {};
    const existingPhotos = Array.isArray(existing.photos)
      ? existing.photos.filter(
          (p) => Boolean(p?.assetId) && !String(p?.previewUrl).startsWith("blob:"),
        )
      : [];

    const newPhoto: CreatorPhoto = {
      id: `studio-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      assetId: uploaded.assetId,
      name: options.filename,
      mimeType: uploaded.mimeType,
      byteSize: uploaded.byteSize,
      previewUrl: uploaded.url,
      caption: options.caption,
      uploadStatus: "uploaded",
    };

    const nextDraft: GiftCreatorState = {
      ...base,
      ...existing,
      ...(options.templateId ? { templateId: options.templateId } : {}),
      ...(options.recipientName?.trim()
        ? { recipientName: options.recipientName.trim() }
        : {}),
      ...(options.senderName?.trim()
        ? { senderName: options.senderName.trim() }
        : {}),
      ...(options.occasion ? { occasion: options.occasion } : {}),
      photos: [newPhoto, ...existingPhotos].slice(0, 8),
      sharing: {
        ...base.sharing,
        ...(existing.sharing ?? {}),
        passcode: "",
      },
    };

    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(nextDraft));
  } catch {
    // Ignore storage quota issues; upload still succeeded on server
  }

  return uploaded;
}
