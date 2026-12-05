"use client";

import { useAdmin } from "@/lib/studio";
import type { AdminCourseDetail } from "@/types/academy";
import { ErrorState, Loading } from "../common/AsyncState";
import { Page } from "../common/PageHeader";
import { CourseForm } from "./CourseForm";

export function EditCourse({ id }: { id: string }) {
  const { data, error, loading, reload } = useAdmin<AdminCourseDetail>(`/courses/${id}`);
  if (error) return <Page><ErrorState error={error} onRetry={reload} /></Page>;
  if (!data || loading || data.course._id !== id) return <Page><Loading label="Loading course…" /></Page>;
  return <CourseForm course={data.course} key={data.course._id} />;
}
