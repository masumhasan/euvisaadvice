import Link from "next/link";
import { Cover } from "@/components/courses/Cover";
import { ROUTES } from "@/constants/routes";
import { categoryLabel } from "@/lib/format";
import type { MyCourse } from "@/types/academy";

export function EnrolledCourseRow({ course }: { course: MyCourse }) {
  const done = course.progressPct >= 100;
  const href = course.resumeLessonId ? ROUTES.lesson(course.slug, course.resumeLessonId) : ROUTES.courseOverview(course.slug);
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-space-md p-space-md bg-surface-level-2 rounded-xl border border-border-neutral">
      <div className="relative w-full sm:w-40 aspect-video flex-shrink-0 rounded-lg overflow-hidden bg-surface-dim">
        <Cover alt={course.title} sizes="160px" src={course.coverUrl} />
      </div>
      <div className="flex-1 min-w-0 space-y-2">
        <h3 className="font-title-card text-title-card text-text-primary truncate">{course.title}</h3>
        {course.categories.length > 0 && (
          <p className="text-xs text-text-muted font-label-code">{course.categories.map(categoryLabel).join(" • ")}</p>
        )}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-1.5 rounded-full bg-surface-elevated overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: `${course.progressPct}%` }} />
          </div>
          <span className="text-xs font-label-code text-text-secondary w-24 text-right">
            {course.completedCount}/{course.lessonCount} • {course.progressPct}%
          </span>
        </div>
      </div>
      <Link
        className="inline-flex justify-center px-4 py-2 rounded-lg bg-primary hover:bg-gold-hover text-on-primary font-label-interactive text-label-interactive transition-colors"
        href={done ? ROUTES.courseOverview(course.slug) : href}
      >
        {done ? "Revisit" : "Continue"}
      </Link>
    </div>
  );
}
