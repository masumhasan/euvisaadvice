import { api, ApiError } from "@/lib/api";
import type { Asset, AssetKind } from "@/types/academy";

const MB = 1024 * 1024;

/** Mirrors the backend limits for quick feedback. The server stays authoritative. */
export const UPLOAD_LIMITS: Record<AssetKind, { maxBytes: number; exts: string[]; label: string }> = {
  video: { maxBytes: 2048 * MB, exts: [".mp4", ".webm"], label: "MP4 or WebM, up to 2 GB" },
  pdf: { maxBytes: 50 * MB, exts: [".pdf"], label: "PDF, up to 50 MB" },
  image: { maxBytes: 5 * MB, exts: [".png", ".jpg", ".jpeg", ".webp"], label: "PNG, JPG or WebP, up to 5 MB" },
  audio: { maxBytes: 200 * MB, exts: [".mp3"], label: "MP3, up to 200 MB" },
};

/** Null when the file looks acceptable, otherwise a message. */
export function checkFile(kind: AssetKind, file: File): string | null {
  const rule = UPLOAD_LIMITS[kind];
  const name = file.name.toLowerCase();
  if (!rule.exts.some((ext) => name.endsWith(ext))) return `Not a supported ${kind} file (${rule.label}).`;
  if (file.size > rule.maxBytes) return `File is too large (${rule.label}).`;
  return null;
}

/** Large files upload directly to R2 so they do not pass through a Vercel Function. */
export function uploadWithProgress(kind: AssetKind, file: File, onProgress: (pct: number) => void, signal?: AbortSignal): Promise<Asset> {
  return uploadDirect(kind, file, onProgress, signal);
}

interface DirectUpload {
  id: string;
  url: string;
  mime: string;
}

async function uploadDirect(kind: AssetKind, file: File, onProgress: (pct: number) => void, signal?: AbortSignal): Promise<Asset> {
  if (signal?.aborted) throw new DOMException("Upload cancelled", "AbortError");
  const session = await api<DirectUpload>(`/academy/admin/uploads/${kind}/direct`, {
    method: "POST",
    body: { originalName: file.name, size: file.size },
    auth: "admin",
    signal,
  });

  try {
    await putToStorage(session.url, session.mime, file, onProgress, signal);
    const result = await api<{ asset: Asset }>(`/academy/admin/uploads/${session.id}/direct/complete`, {
      method: "POST",
      auth: "admin",
      signal,
    });
    onProgress(100);
    return result.asset;
  } catch (err) {
    try {
      await api<void>(`/academy/admin/uploads/${session.id}/direct`, { method: "DELETE", auth: "admin" });
    } catch (cleanupError) {
      const uploadMessage = err instanceof Error ? err.message : "Upload failed.";
      const cleanupMessage = cleanupError instanceof Error ? cleanupError.message : "Unknown cleanup error.";
      throw new ApiError(`${uploadMessage} Cleanup of the incomplete upload also failed: ${cleanupMessage}`, 0);
    }
    throw err;
  }
}

function putToStorage(url: string, mime: string, file: File, onProgress: (pct: number) => void, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) return Promise.reject(new DOMException("Upload cancelled", "AbortError"));
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const cleanup = () => signal?.removeEventListener("abort", abort);
    const abort = () => xhr.abort();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", mime);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
    };
    xhr.onerror = () => {
      cleanup();
      reject(new ApiError("Cannot reach R2 storage. Check the bucket CORS settings and try again.", 0));
    };
    xhr.onabort = () => {
      cleanup();
      reject(new DOMException("Upload cancelled", "AbortError"));
    };
    xhr.onload = () => {
      cleanup();
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      reject(new ApiError(`Storage upload failed (${xhr.status}).`, xhr.status));
    };
    signal?.addEventListener("abort", abort, { once: true });
    try {
      xhr.send(file);
    } catch (err) {
      cleanup();
      reject(err);
    }
  });
}
