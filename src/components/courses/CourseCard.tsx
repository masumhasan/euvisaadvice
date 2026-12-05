import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import { formatDuration, formatPrice } from "@/lib/format";
import type { CourseCard as CourseCardData } from "@/types/academy";
import { Cover } from "./Cover";

export function CoursePrice({ course }: { course: Pick<CourseCardData, "priceCents" | "listPriceCents" | "currency"> }) {
  const { priceCents, listPriceCents, currency } = course;
  return (
    <div className="flex items-baseline gap-2">
      <span className="font-headline-sm text-headline-sm text-text-primary font-bold">
        {formatPrice(priceCents, currency)}
      </span>
      {listPriceCents !== null && listPriceCents > priceCents && (
        <span className="text-text-muted line-through text-xs font-label-code">
          {formatPrice(listPriceCents, currency)}
        </span>
      )}
    </div>
  );
}

export function CourseMeta({ course }: { course: Pick<CourseCardData, "lessonCount" | "durationSec"> }) {
  const duration = formatDuration(course.durationSec);
  return (
    <div className="flex items-center gap-3 text-xs text-text-muted font-label-code">
      <span className="inline-flex items-center gap-1">
        <Icon className="text-[14px]" name="play_lesson" />
        {course.lessonCount} {course.lessonCount === 1 ? "lesson" : "lessons"}
      </span>
      {duration && (
        <span className="inline-flex items-center gap-1">
          <Icon className="text-[14px]" name="schedule" />
          {duration}
        </span>
      )}
    </div>
  );
}

export function CourseCard({ course }: { course: CourseCardData }) {
  const href = ROUTES.course(course.slug);
  return (
    <div className="course-card group bg-surface-level-2 border border-gold-hairline hover:border-gold-hairline-bright rounded-xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_-10px_rgba(0,0,0,0.8)]">
      <div>
        <Link className="relative block w-full aspect-video bg-surface-dim overflow-hidden" href={href}>
          <Cover
            alt={course.title}
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            src={course.coverUrl}
          />
        </Link>
        <div className="p-space-md flex flex-col gap-space-xs">
          {course.overline && <div className="text-xs text-text-muted font-label-code">{course.overline}</div>}
          <h4 className="font-title-card text-title-card text-text-primary group-hover:text-primary transition-colors">
            <Link href={href}>{course.title}</Link>
          </h4>
          {course.subtitle && (
            <p className="font-body-muted text-body-muted text-text-secondary line-clamp-2">{course.subtitle}</p>
          )}
          <CourseMeta course={course} />
        </div>
      </div>
      <div className="p-space-md pt-3 flex items-center justify-between border-t border-border-neutral/60 mt-3">
        <CoursePrice course={course} />
        <Link
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary hover:bg-gold-hover text-on-primary font-label-interactive text-label-interactive transition-colors shadow-sm"
          href={href}
        >
          <span>View course</span>
          <Icon className="text-[16px]" name="arrow_forward" />
        </Link>
      </div>
    </div>
  );
}
