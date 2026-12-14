import { getAdminToken, clearAdminToken } from "@/lib/adminAuth";
import { clearToken, getToken } from "@/lib/auth";

/** Backend origin, no trailing slash. One variable serves the whole site (main + academy). */
export const BACKEND = (process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:5000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Which stored token a call uses. The studio prefers the admin token, learners the student token. */
export type AuthKind = "student" | "admin" | "none";

export function bearer(kind: AuthKind): string | null {
  if (typeof window === "undefined" || kind === "none") return null;
  return kind === "admin" ? (getAdminToken() ?? getToken()) : (getToken() ?? getAdminToken());
}

export function clearSession(): void {
  clearToken();
  clearAdminToken();
}

interface Options {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  /** JSON body. */
  body?: unknown;
  /** Multipart body (uploads). Do not set Content-Type: the browser adds the boundary. */
  form?: FormData;
  auth?: AuthKind;
  signal?: AbortSignal;
}

async function toError(res: Response): Promise<ApiError> {
  let message = `Request failed (${res.status})`;
  let code: string | undefined;
  try {
    const data = (await res.json()) as { error?: string; code?: string; issues?: { path: string; message: string }[] };
    // Validation failures carry per-field issues; surface the first one, it is the actionable one.
    message = data.issues?.[0] ? `${data.issues[0].path}: ${data.issues[0].message}` : (data.error ?? message);
    code = data.code;
  } catch {
    /* non-JSON error body */
  }
  return new ApiError(message, res.status, code);
}

/**
 * Browser call to the backend. `path` starts at /api, e.g. "/academy/me/enrollments" or "/auth/login".
 * Returns parsed JSON; throws ApiError for any non-2xx response (and for an unreachable server).
 */
export async function api<T>(path: string, { method, body, form, auth = "student", signal }: Options = {}): Promise<T> {
  const headers: Record<string, string> = {};
  const token = bearer(auth);
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let res: Response;
  try {
    res = await fetch(`${BACKEND}/api${path}`, {
      method: method ?? (body !== undefined || form ? "POST" : "GET"),
      headers,
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
      signal,
    });
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    throw new ApiError("Cannot reach the server. Check your connection and try again.", 0);
  }
  if (!res.ok) throw await toError(res);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

/**
 * Server-component read of public data (no token). 404 -> null so pages can call notFound().
 * Never cached: Next would serve one stale copy after expiry, so a course published in the studio
 * would be missing from the catalog on the next visit. These reads are single indexed queries.
 */
export async function serverGet<T>(path: string): Promise<T | null> {
  const res = await fetch(`${BACKEND}/api${path}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw await toError(res);
  return (await res.json()) as T;
}

/** The API returns media as relative paths ("/api/academy/media/<id>"); make them loadable from the site. */
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return /^https?:\/\//.test(path) ? path : `${BACKEND}${path}`;
}
