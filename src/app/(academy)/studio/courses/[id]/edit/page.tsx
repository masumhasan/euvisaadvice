import type { Metadata } from "next";
import { EditCourse } from "@/components/studio/course-form/EditCourse";

export const metadata: Metadata = { title: "Edit course" };

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditCourse id={id} />;
}
