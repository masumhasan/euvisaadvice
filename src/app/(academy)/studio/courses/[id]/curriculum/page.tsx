import type { Metadata } from "next";
import { CurriculumBuilder } from "@/components/studio/curriculum/CurriculumBuilder";

export const metadata: Metadata = { title: "Curriculum" };

export default async function CurriculumPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CurriculumBuilder courseId={id} />;
}
