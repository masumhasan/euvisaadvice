import type { Metadata } from "next";
import { CourseOverview } from "@/components/learn/CourseOverview";
import { serverGet } from "@/lib/api";
import type { CourseDetail } from "@/types/academy";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/** Public detail exists only for published courses; an enrolled learner may own an unpublished one. */
async function publicDetail(slug: string): Promise<CourseDetail | null> {
  try {
    return (await serverGet<{ course: CourseDetail }>(`/academy/courses/${slug}`))?.course ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = await publicDetail(slug);
  return { title: course ? `Course Overview | ${course.title}` : "Course Overview" };
}

export default async function CourseOverviewPage({ params }: PageProps) {
  const { slug } = await params;
  const course = await publicDetail(slug);
  return <CourseOverview lead={course?.landing.lead} outcomes={course?.landing.outcomes} />;
}
