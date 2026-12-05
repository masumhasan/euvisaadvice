import type { Metadata } from "next";
import { PdfBooksSection } from "@/components/books/PdfBooksSection";
import { CatalogFilterProvider } from "@/components/courses/CatalogFilterContext";
import { CatalogHero } from "@/components/courses/CatalogHero";
import { CourseGrid } from "@/components/courses/CourseGrid";
import { FeaturedCourseCard } from "@/components/courses/FeaturedCourseCard";
import { CheckoutCancelledNotice } from "@/components/payment/CheckoutCancelledNotice";
import { serverGet } from "@/lib/api";
import type { BookItem, CourseCard, Paged } from "@/types/academy";

export const metadata: Metadata = { title: "Visa & Immigration Courses & PDF Books" };
export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ q?: string; checkout?: string }>;
}

export default async function CoursesPage({ searchParams }: PageProps) {
  const { q, checkout } = await searchParams;
  const [courses, books] = await Promise.all([
    serverGet<Paged<CourseCard>>("/academy/courses?limit=100"),
    serverGet<Paged<BookItem>>("/academy/books?limit=100"),
  ]);
  const items = courses?.items ?? [];
  const featured = items.find((course) => course.featured);

  return (
    <div className="flex flex-col w-full">
      {checkout === "cancelled" && <CheckoutCancelledNotice />}
      <CatalogFilterProvider courses={items} initialQuery={q ?? ""}>
        <CatalogHero />
        {featured && <FeaturedCourseCard course={featured} />}
        <CourseGrid />
      </CatalogFilterProvider>
      <PdfBooksSection books={books?.items ?? []} />
    </div>
  );
}
