import { Cover } from "@/components/courses/Cover";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import type { MyCourse } from "@/types/academy";

/** The "continue learning" card: resumes at the last lesson, or opens the course when none is recorded. */
export function ActiveTrackCard({ course }: { course: MyCourse }) {
  const href = course.resumeLessonId ? ROUTES.lesson(course.slug, course.resumeLessonId) : ROUTES.courseOverview(course.slug);
  return (
    <section className="mb-space-xl bg-surface-level-1 border border-gold-hairline rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
      <div className="relative md:col-span-4 aspect-video md:aspect-auto md:min-h-48">
        <Cover alt={course.title} sizes="(min-width: 768px) 33vw, 100vw" src={course.coverUrl} />
      </div>
      <div className="md:col-span-8 p-space-lg flex flex-col gap-space-sm justify-center">
        <span className="font-label-code text-[11px] text-primary uppercase tracking-widest">Continue learning</span>
        <h2 className="font-headline-sm text-headline-sm text-text-primary">{course.title}</h2>
        <div>
          <div className="flex justify-between text-xs font-label-code text-text-secondary mb-1">
            <span>
              {course.completedCount} of {course.lessonCount} lessons
            </span>
            <span>{course.progressPct}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-surface-elevated overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: `${course.progressPct}%` }} />
          </div>
        </div>
        <div>
          <Button href={href} size="lg">
            <Icon className="text-[18px]" name="play_arrow" />
            <span>{course.completedCount > 0 ? "Resume" : "Start"}</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
