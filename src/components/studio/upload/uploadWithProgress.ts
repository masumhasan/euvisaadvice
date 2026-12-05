import { ApiError, BACKEND, bearer } from "@/lib/api";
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

/** fetch cannot report upload progress, so uploads go through XMLHttpRequest. */
export function uploadWithProgress(kind: AssetKind, file: File, onProgress: (pct: number) => void, signal?: AbortSignal): Promise<Asset> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${BACKEND}/api/academy/admin/uploads/${kind}`);
    const token = bearer("admin");
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);

    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onerror = () => reject(new ApiError("Cannot reach the server. Check your connection and try again.", 0));
    xhr.onabort = () => reject(new DOMException("Upload cancelled", "AbortError"));
    xhr.onload = () => {
      let data: { asset?: Asset; error?: string; issues?: { path: string; message: string }[] } = {};
      try {
        data = JSON.parse(xhr.responseText) as typeof data;
      } catch {
        /* non-JSON body */
      }
      if (xhr.status >= 200 && xhr.status < 300 && data.asset) return resolve(data.asset);
      const message = data.issues?.[0]?.message ?? data.error ?? `Upload failed (${xhr.status})`;
      reject(new ApiError(message, xhr.status));
    };
    signal?.addEventListener("abort", () => xhr.abort());

    const form = new FormData();
    form.append("file", file);
    xhr.send(form);
  });
}
