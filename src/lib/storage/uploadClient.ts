import type { MediaKind } from "./validation";

export const DIRECT_UPLOAD_THRESHOLD_BYTES = 4 * 1024 * 1024; // 4 MB (safely below Vercel 4.5 MB body limit)

export interface UploadedMediaPayload {
  assetId: string;
  objectKey: string;
  mimeType: string;
  byteSize: number;
  url: string;
}

export interface UploadMediaOptions {
  file: File;
  mediaKind: MediaKind;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
  preferDirect?: boolean;
}

/**
 * Hybrid media uploader:
 * - Small files (<= 4 MB) use `/api/media/upload` for instant single-roundtrip upload.
 * - Larger files (> 4 MB, up to 50 MB video) use direct-to-Neon Object Storage via
 *   `/api/media/presign` -> PUT uploadUrl -> `/api/media/complete` with server-side
 *   size and magic-byte verification.
 */
export async function uploadMediaFile(
  options: UploadMediaOptions,
): Promise<UploadedMediaPayload> {
  const useDirect =
    options.preferDirect === true ||
    options.file.size > DIRECT_UPLOAD_THRESHOLD_BYTES;

  if (!useDirect) {
    return uploadProxied(options);
  }

  return uploadDirect(options);
}

async function uploadProxied(
  options: UploadMediaOptions,
): Promise<UploadedMediaPayload> {
  const formData = new FormData();
  formData.append("file", options.file);
  formData.append("mediaKind", options.mediaKind);

  options.onProgress?.(15);

  const response = await fetch("/api/media/upload", {
    method: "POST",
    body: formData,
    signal: options.signal,
  });

  const payload = (await response.json()) as Partial<UploadedMediaPayload> & {
    error?: { message?: string };
  };

  if (!response.ok || !payload.assetId || !payload.url) {
    throw new Error(
      payload.error?.message ?? "Media upload failed. Please try again.",
    );
  }

  options.onProgress?.(100);
  return {
    assetId: payload.assetId,
    objectKey: payload.objectKey ?? "",
    mimeType: payload.mimeType ?? options.file.type,
    byteSize: payload.byteSize ?? options.file.size,
    url: payload.url,
  };
}

async function uploadDirect(
  options: UploadMediaOptions,
): Promise<UploadedMediaPayload> {
  options.onProgress?.(5);

  const presignRes = await fetch("/api/media/presign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mediaKind: options.mediaKind,
      mimeType: options.file.type,
      byteSize: options.file.size,
      originalFilename: options.file.name.slice(0, 200),
    }),
    signal: options.signal,
  });

  const presignData = (await presignRes.json()) as {
    assetId?: string;
    uploadUrl?: string;
    contentType?: string;
    error?: { message?: string };
  };

  if (!presignRes.ok || !presignData.assetId || !presignData.uploadUrl) {
    throw new Error(
      presignData.error?.message ??
        "Unable to authorize upload. Please try again.",
    );
  }

  await putFileWithProgress({
    uploadUrl: presignData.uploadUrl,
    file: options.file,
    contentType: presignData.contentType ?? options.file.type,
    onProgress: (fraction) => {
      options.onProgress?.(Math.min(90, Math.round(10 + fraction * 80)));
    },
    signal: options.signal,
  });

  options.onProgress?.(94);

  const completeRes = await fetch("/api/media/complete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ assetId: presignData.assetId }),
    signal: options.signal,
  });

  const completeData = (await completeRes.json()) as Partial<UploadedMediaPayload> & {
    error?: { message?: string };
  };

  if (!completeRes.ok || !completeData.assetId || !completeData.url) {
    throw new Error(
      completeData.error?.message ??
        "Upload could not be verified. Please try again.",
    );
  }

  options.onProgress?.(100);
  return {
    assetId: completeData.assetId,
    objectKey: completeData.objectKey ?? "",
    mimeType: completeData.mimeType ?? options.file.type,
    byteSize: completeData.byteSize ?? options.file.size,
    url: completeData.url,
  };
}

function putFileWithProgress(params: {
  uploadUrl: string;
  file: File;
  contentType: string;
  onProgress: (fraction: number) => void;
  signal?: AbortSignal;
}): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", params.uploadUrl, true);
    xhr.setRequestHeader("Content-Type", params.contentType);

    const onAbort = () => {
      xhr.abort();
      reject(new Error("Upload canceled."));
    };

    if (params.signal) {
      if (params.signal.aborted) {
        onAbort();
        return;
      }
      params.signal.addEventListener("abort", onAbort, { once: true });
    }

    const cleanup = () => {
      params.signal?.removeEventListener("abort", onAbort);
    };

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        params.onProgress(event.loaded / event.total);
      }
    };

    xhr.onload = () => {
      cleanup();
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else if (xhr.status === 403) {
        reject(
          new Error(
            "Upload authorization expired before transfer finished. Please retry.",
          ),
        );
      } else {
        reject(new Error("Direct upload failed. Please try again."));
      }
    };

    xhr.onerror = () => {
      cleanup();
      reject(new Error("Network error while uploading media. Please retry."));
    };

    xhr.send(params.file);
  });
}
