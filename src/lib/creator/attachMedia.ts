import type { CreatorPhoto, CreatorTemplateId, GiftCreatorState } from "./types";
import { createInitialCreatorState } from "./catalog";
import type { MediaKind } from "@/lib/storage/validation";

const DRAFT_STORAGE_KEY = "frost_and_fizz_creator_draft_v1";

export interface UploadedMediaResult {
  assetId: string;
  objectKey: string;
  mimeType: string;
  byteSize: number;
  url: string;
}

/**
 * Uploads a generated Blob/File permanently to Neon Object Storage via
 * `/api/media/upload` and attaches it directly to the Gift Creator Studio draft.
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
}): Promise<UploadedMediaResult> {
  const file = new File([options.blob], options.filename, {
    type: options.blob.type || "image/png",
  });

  const formData = new FormData();
  formData.append("file", file);
  formData.append("mediaKind", options.mediaKind);

  const response = await fetch("/api/media/upload", {
    method: "POST",
    body: formData,
  });

  const payload = (await response.json()) as Partial<UploadedMediaResult> & {
    error?: { message?: string };
  };

  if (!response.ok || !payload.assetId || !payload.url) {
    throw new Error(
      payload.error?.message ?? "Unable to upload media to gift storage.",
    );
  }

  const uploaded: UploadedMediaResult = {
    assetId: payload.assetId,
    objectKey: payload.objectKey ?? "",
    mimeType: payload.mimeType ?? file.type,
    byteSize: payload.byteSize ?? file.size,
    url: payload.url,
  };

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
