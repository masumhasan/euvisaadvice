import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import type { CourseCard } from "@/types/academy";
import { CourseMeta, CoursePrice } from "./CourseCard";
import { Cover } from "./Cover";

export function FeaturedCourseCard({ course }: { course: CourseCard }) {
  return (
    <div className="max-w-[1440px] mx-auto px-gutter mb-space-3xl w-full">
      <div className="relative bg-gradient-to-br from-surface-level-2 via-surface-level-1 to-surface-base border border-gold-hairline-bright rounded-2xl p-space-lg lg:p-space-xl overflow-hidden shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)]">
        <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center relative z-10">
          <div className="lg:col-span-7 flex flex-col gap-space-md">
            <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded bg-gold-subtle-fill border border-gold-hairline text-primary font-label-code text-[11px] font-semibold tracking-wider uppercase">
              <Icon className="text-[14px]" filled name="star" />
              Featured
            </span>
            {course.overline && <p className="font-label-code text-xs text-text-muted">{course.overline}</p>}
            <h2 className="font-headline-lg text-headline-lg text-text-primary leading-tight">{course.title}</h2>
            {course.subtitle && (
              <p className="font-body-default text-body-default text-text-secondary max-w-xl">{course.subtitle}</p>
            )}
            <CourseMeta course={course} />
            <div className="flex items-center gap-space-md pt-2">
              <CoursePrice course={course} />
              <Button className="shadow-[0_4px_20px_rgba(217,164,65,0.3)]" href={ROUTES.course(course.slug)} size="lg">
                <span>View course</span>
                <Icon className="text-[18px]" name="arrow_forward" />
              </Button>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="relative rounded-xl overflow-hidden border border-gold-hairline bg-surface-level-1 shadow-2xl aspect-video">
              <Cover alt={course.title} priority sizes="(min-width: 1024px) 40vw, 100vw" src={course.coverUrl} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
