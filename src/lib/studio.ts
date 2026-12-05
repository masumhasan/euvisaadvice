import { api, mediaUrl } from "@/lib/api";
import { useApi } from "@/lib/useApi";

type Opts = Omit<NonNullable<Parameters<typeof api>[1]>, "auth">;

/** Studio call: always sent with the admin token. `path` starts after /api/academy/admin. */
export function admin<T>(path: string, opts: Opts = {}): Promise<T> {
  return api<T>(`/academy/admin${path}`, { ...opts, auth: "admin" });
}

/** Read hook for studio endpoints; pass null to wait. */
export function useAdmin<T>(path: string | null) {
  return useApi<T>(path === null ? null : `/academy/admin${path}`, "admin");
}

/** "29,50" or "29.5" -> 2950. Null when empty or not a non-negative number. */
export function eurosToCents(value: string): number | null {
  const n = Number(value.trim().replace(",", "."));
  return value.trim() !== "" && Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
}

export const centsToEuros = (cents?: number | null): string => (cents == null ? "" : (cents / 100).toFixed(2));

/** Images are public, so a stored asset id is enough to show a thumbnail. */
export const imageSrc = (assetId?: string | null): string | null => (assetId ? mediaUrl(`/api/academy/media/${assetId}`) : null);

export const formatBytes = (bytes: number): string =>
  bytes >= 1024 ** 3 ? `${(bytes / 1024 ** 3).toFixed(1)} GB` : bytes >= 1024 ** 2 ? `${(bytes / 1024 ** 2).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
