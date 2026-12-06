"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { useSession } from "@/lib/session";
import type { ItemKind, MyEnrollments } from "@/types/academy";

/** The signed-in learner's library; `data` stays null for visitors (no request is made). */
export function useMyEnrollments() {
  const { status } = useSession();
  const res = useApi<MyEnrollments>(status === "authed" ? "/academy/me/enrollments" : null);
  return { ...res, authed: status === "authed", sessionLoading: status === "loading" };
}

/** Start a Stripe checkout for one item and send the browser to the hosted payment page. */
export function useBuy(kind: ItemKind, itemId: string) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [alreadyOwned, setAlreadyOwned] = useState(false);

  async function buy(acceptedTerms: boolean) {
    setBusy(true);
    setError(null);
    try {
      const { url } = await api<{ url: string; orderId: string }>("/academy/checkout", { body: { kind, itemId, acceptedTerms } });
      window.location.assign(url);
    } catch (err) {
      if (err instanceof ApiError && err.code === "ALREADY_OWNED") setAlreadyOwned(true);
      else setError(err instanceof Error ? err.message : "Could not start checkout. Please try again.");
      setBusy(false);
    }
  }
  return { buy, busy, error, alreadyOwned };
}
