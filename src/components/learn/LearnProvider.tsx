"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ApiError } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { LearnCurriculum } from "@/types/academy";

interface LearnState {
  slug: string;
  curriculum: LearnCurriculum | null;
  error: ApiError | null;
  /** True only for the first load; a reload keeps showing the current curriculum. */
  loading: boolean;
  reload: () => void;
}

const LearnContext = createContext<LearnState | null>(null);

/** Fetches the course curriculum once and shares it with the shell, sidebar, overview and lesson pages. */
export function LearnProvider({ slug, children }: { slug: string; children: ReactNode }) {
  const { data, error, loading, reload } = useApi<LearnCurriculum>(`/academy/learn/${slug}`);
  const value: LearnState = { slug, curriculum: data, error, loading: loading && !data, reload };
  return <LearnContext.Provider value={value}>{children}</LearnContext.Provider>;
}

export function useLearn(): LearnState {
  const ctx = useContext(LearnContext);
  if (!ctx) throw new Error("useLearn must be used inside <LearnProvider>");
  return ctx;
}
