"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError, type AuthKind } from "@/lib/api";

interface State<T> {
  /** The request this state answers; a mismatch with the current request means "still loading". */
  key: string | null;
  data: T | null;
  error: ApiError | null;
}

/**
 * Fetch one endpoint from a client component. Pass `null` to wait (e.g. until an id is known).
 * `reload()` refetches after a mutation. Previous data stays in `data` while the next request is
 * loading, so check `loading` before trusting it after a path change.
 */
export function useApi<T>(path: string | null, auth: AuthKind = "student") {
  const [tick, setTick] = useState(0);
  const [state, setState] = useState<State<T>>({ key: null, data: null, error: null });
  const reload = useCallback(() => setTick((t) => t + 1), []);
  const key = path === null ? null : `${auth}|${path}|${tick}`;

  useEffect(() => {
    if (key === null || path === null) return;
    const controller = new AbortController();
    api<T>(path, { auth, signal: controller.signal })
      .then((data) => setState({ key, data, error: null }))
      .catch((err: unknown) => {
        if ((err as Error).name === "AbortError") return;
        setState((s) => ({ key, data: s.data, error: err as ApiError }));
      });
    return () => controller.abort();
  }, [key, path, auth]);

  return {
    data: state.data,
    error: state.key === key ? state.error : null,
    loading: key !== null && state.key !== key,
    reload,
  };
}
