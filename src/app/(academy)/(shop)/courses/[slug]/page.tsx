import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseDetailHero } from "@/components/course-detail/CourseDetailHero";
import { CurriculumAccordion } from "@/components/course-detail/CurriculumAccordion";
import { FaqAccordion } from "@/components/course-detail/FaqAccordion";
import { InstructorSection } from "@/components/course-detail/InstructorSection";
import { LegalNotice } from "@/components/course-detail/LegalNotice";
import { OutcomesSection, PrerequisitesSection } from "@/components/course-detail/OutcomesAndPrerequisites";
import { PurchaseCard } from "@/components/course-detail/PurchaseCard";
import { CheckoutCancelledNotice } from "@/components/payment/CheckoutCancelledNotice";
import { serverGet } from "@/lib/api";
import type { CourseDetail } from "@/types/academy";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ checkout?: string }>;
}

const load = (slug: string) => serverGet<{ course: CourseDetail }>(`/academy/courses/${encodeURIComponent(slug)}`);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await load(slug);
  return { title: data?.course.title ?? "Course not found" };
}

export default async function CourseDetailPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { checkout } = await searchParams;
  const data = await load(slug);
  if (!data) notFound();
  const { course } = data;
  const { landing } = course;

  return (
    <div className="relative w-full overflow-hidden">
      <div className="absolute -top-40 right-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[140px] pointer-events-none" />
      {checkout === "cancelled" && <CheckoutCancelledNotice />}
      <div className="max-w-[1440px] mx-auto px-gutter py-space-xl relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
          <div className="lg:col-span-7 xl:col-span-8 space-y-space-2xl min-w-0">
            <CourseDetailHero course={course} />
            {landing.outcomes && landing.outcomes.length > 0 && <OutcomesSection outcomes={landing.outcomes} />}
            {landing.prerequisites && landing.prerequisites.length > 0 && (
              <PrerequisitesSection items={landing.prerequisites} />
            )}
            {course.modules.length > 0 && <CurriculumAccordion course={course} />}
            {landing.instructor?.name && <InstructorSection instructor={landing.instructor} />}
            {landing.faqs && landing.faqs.length > 0 && <FaqAccordion faqs={landing.faqs} />}
            {landing.legalNotice && <LegalNotice text={landing.legalNotice} />}
          </div>
          <PurchaseCard course={course} />
        </div>
      </div>
    </div>
  );
}
