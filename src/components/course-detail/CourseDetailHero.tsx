import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import { formatDuration } from "@/lib/format";
import type { CourseDetail } from "@/types/academy";

export function CourseDetailHero({ course }: { course: CourseDetail }) {
  const { landing } = course;
  const duration = formatDuration(course.durationSec);

  return (
    <>
      <nav
        aria-label="Breadcrumb"
        className="mb-space-lg flex items-center gap-space-xs font-label-code text-label-code text-text-muted"
      >
        <Link className="hover:text-primary transition-colors flex items-center gap-1" href={ROUTES.home}>
          <Icon className="text-[16px]" name="home" />
          <span>Home</span>
        </Link>
        <span>/</span>
        <Link className="hover:text-primary transition-colors" href={ROUTES.courses}>
          Courses
        </Link>
        <span>/</span>
        <span className="text-on-surface truncate max-w-xs md:max-w-md">{course.title}</span>
      </nav>

      <section className="space-y-space-md">
        {landing.overline && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-surface-level-2 border border-gold-hairline text-primary font-label-code text-[11px] tracking-widest uppercase">
            <span>{landing.overline}</span>
          </div>
        )}
        <h1 className="font-headline-lg text-headline-lg text-text-primary tracking-tight leading-tight">
          {course.title}
        </h1>
        {landing.subtitle && (
          <p className="font-body-legal text-body-legal text-on-surface-variant max-w-3xl">{landing.subtitle}</p>
        )}
        {landing.lead && (
          <p className="font-body-default text-body-default text-text-secondary max-w-3xl whitespace-pre-line">
            {landing.lead}
          </p>
        )}
        <div className="pt-space-xs flex flex-wrap items-center gap-y-3 gap-x-6 text-body-muted font-body-muted text-text-secondary border-y border-border-neutral/60 py-3">
          <div className="flex items-center gap-1.5">
            <Icon className="text-text-muted text-[18px]" name="play_lesson" />
            <span>
              {course.lessonCount} {course.lessonCount === 1 ? "lesson" : "lessons"}
            </span>
          </div>
          {duration && (
            <div className="flex items-center gap-1.5">
              <Icon className="text-text-muted text-[18px]" name="schedule" />
              <span>{duration}</span>
            </div>
          )}
          {landing.language && (
            <div className="flex items-center gap-1.5">
              <Icon className="text-text-muted text-[18px]" name="translate" />
              <span>{landing.language}</span>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
