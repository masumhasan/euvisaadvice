import type { Metadata } from "next";
import { CourseForm } from "@/components/studio/course-form/CourseForm";

export const metadata: Metadata = { title: "New course" };

export default function NewCoursePage() {
  return <CourseForm />;
}
