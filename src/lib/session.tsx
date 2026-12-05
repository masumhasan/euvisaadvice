"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, bearer, clearSession } from "@/lib/api";
import { clearAdminToken, setAdminToken } from "@/lib/adminAuth";
import { setToken } from "@/lib/auth";
import type { AuthUser } from "@/types/academy";

export type SessionStatus = "loading" | "anon" | "authed";

interface Session {
  status: SessionStatus;
  user: AuthUser | null;
  /** Store a token from /auth/login or /auth/verify-otp and mark the user signed in. */
  signIn(token: string, user: AuthUser): void;
  signOut(): void;
  /** Replace the stored user after a profile edit. */
  updateUser(user: AuthUser): void;
}

const SessionContext = createContext<Session | null>(null);

/**
 * Mounted once in the academy root layout. The token lives in localStorage (same keys as the main
 * site), so it is validated against /auth/me on load: a stale or banned token becomes "anon"
 * instead of leaving pages half-working.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ status: SessionStatus; user: AuthUser | null }>({ status: "loading", user: null });

  useEffect(() => {
    if (!bearer("student")) {
      // Resolves on the next tick so this stays an async state update, not a synchronous one in the effect.
      void Promise.resolve().then(() => setState({ status: "anon", user: null }));
      return;
    }
    api<{ user: AuthUser }>("/auth/me")
      .then(({ user }) => setState({ status: "authed", user }))
      .catch(() => {
        clearSession();
        setState({ status: "anon", user: null });
      });
  }, []);

  const signIn = useCallback((token: string, user: AuthUser) => {
    setToken(token);
    // The studio and the main-site dashboard read the admin key; learners must not keep a stale one.
    if (user.role === "admin") setAdminToken(token);
    else clearAdminToken();
    setState({ status: "authed", user });
  }, []);

  const signOut = useCallback(() => {
    clearSession();
    setState({ status: "anon", user: null });
  }, []);

  const updateUser = useCallback((user: AuthUser) => setState({ status: "authed", user }), []);

  const value = useMemo<Session>(() => ({ ...state, signIn, signOut, updateUser }), [state, signIn, signOut, updateUser]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside <SessionProvider>");
  return ctx;
}

/** Only follow same-site relative redirects; anything else (https://evil, //evil) falls back. */
export function safeNext(next: string | null, fallback: string): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}
