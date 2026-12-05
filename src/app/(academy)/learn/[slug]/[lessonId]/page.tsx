"use client";

import { use } from "react";
import { LessonView } from "@/components/lesson/LessonView";

export default function LessonPage({ params }: { params: Promise<{ slug: string; lessonId: string }> }) {
  const { lessonId } = use(params);
  return <LessonView lessonId={lessonId} />;
}
