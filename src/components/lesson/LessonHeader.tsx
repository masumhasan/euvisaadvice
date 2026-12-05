import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import { formatDuration } from "@/lib/format";
import type { LessonContent, LessonKind } from "@/types/academy";

const KIND_LABEL: Record<LessonKind, { icon: string; label: string }> = {
  video: { icon: "videocam", label: "Video" },
  article: { icon: "article", label: "Reading" },
  quiz: { icon: "quiz", label: "Quiz" },
  assignment: { icon: "assignment", label: "Assignment" },
};

const NAV_BTN =
  "px-space-md py-2 rounded-lg bg-surface-level-2 text-on-surface hover:text-text-primary hover:bg-surface-elevated font-label-interactive text-label-interactive inline-flex items-center gap-2 transition-all";

interface Props {
  slug: string;
  lesson: LessonContent;
  courseTitle?: string;
}

export function LessonHeader({ slug, lesson, courseTitle }: Props) {
  const kind = KIND_LABEL[lesson.kind];
  const duration = formatDuration(lesson.durationSec);
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md mb-space-lg">
      <div className="flex flex-col gap-1 min-w-0">
        <div className="flex items-center gap-2 font-label-code text-[0.75rem] text-text-muted">
          <Link className="hover:text-primary transition-colors" href={ROUTES.myLearning}>
            My Learning
          </Link>
          <span>/</span>
          <Link className="hover:text-primary transition-colors truncate" href={ROUTES.courseOverview(slug)}>
            {courseTitle ?? "Course"}
          </Link>
        </div>
        {lesson.module && (
          <p className="font-label-code text-[0.75rem] text-text-muted">
            <b className="text-primary font-semibold">Module {lesson.module.number}</b> · {lesson.module.title} ·{" "}
            {lesson.module.position ? `Lesson ${lesson.module.position} of ${lesson.module.lessonCount}` : "Module check"}
          </p>
        )}
        <h1 className="font-headline-md text-headline-md text-text-primary tracking-tight">{lesson.title}</h1>
        <div className="flex flex-wrap items-center gap-space-xs mt-1">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-level-2 text-primary font-label-code text-[0.6875rem] uppercase tracking-wider">
            <Icon className="text-[14px]" name={kind.icon} /> {kind.label}
            {duration && ` · ${duration}`}
          </span>
          {lesson.freePreview && (
            <span className="px-2.5 py-1 rounded bg-status-success-bg text-status-success font-label-code text-[0.6875rem]">
              Free preview
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-space-sm flex-shrink-0 self-start lg:self-center">
        {lesson.prevLessonId && (
          <Link className={NAV_BTN} href={ROUTES.lesson(slug, lesson.prevLessonId)}>
            <Icon className="text-[18px]" name="arrow_back" />
            <span>Previous</span>
          </Link>
        )}
        {lesson.nextLessonId && (
          <Link className={NAV_BTN} href={ROUTES.lesson(slug, lesson.nextLessonId)}>
            <span>Next</span>
            <Icon className="text-[18px]" name="arrow_forward" />
          </Link>
        )}
      </div>
    </div>
  );
}
