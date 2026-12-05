"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { CourseCard } from "@/types/academy";

interface CatalogFilterValue {
  courses: CourseCard[];
  /** Distinct categories of the loaded courses, in first-seen order. */
  categories: string[];
  query: string;
  setQuery: (value: string) => void;
  /** "all" or one of `categories`. */
  category: string;
  setCategory: (value: string) => void;
  visibleCourses: CourseCard[];
}

const CatalogFilterContext = createContext<CatalogFilterValue | null>(null);

function matches(course: CourseCard, query: string, category: string) {
  if (category !== "all" && !course.categories.includes(category)) return false;
  if (!query) return true;
  return [course.title, course.overline, course.subtitle].join(" ").toLowerCase().includes(query);
}

interface ProviderProps {
  courses: CourseCard[];
  initialQuery?: string;
  children: ReactNode;
}

/** Shares search / category state between the catalog hero and course grid. */
export function CatalogFilterProvider({ courses, initialQuery = "", children }: ProviderProps) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("all");

  const categories = useMemo(() => [...new Set(courses.flatMap((c) => c.categories))], [courses]);
  const visibleCourses = useMemo(() => {
    const normalized = query.toLowerCase().trim();
    return courses.filter((course) => matches(course, normalized, category));
  }, [courses, query, category]);

  const value = { courses, categories, query, setQuery, category, setCategory, visibleCourses };
  return <CatalogFilterContext.Provider value={value}>{children}</CatalogFilterContext.Provider>;
}

export function useCatalogFilter() {
  const context = useContext(CatalogFilterContext);
  if (!context) throw new Error("useCatalogFilter must be used inside CatalogFilterProvider");
  return context;
}
