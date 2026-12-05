"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import { formatDuration } from "@/lib/format";
import { useLearn } from "./LearnProvider";
import { ModuleCards } from "./ModuleCards";
import { EnrolPanel, ErrorPanel, LoadingPanel, NotFoundPanel } from "./StatePanels";

interface Props {
  /** From the public course detail; absent when the course is not published. */
  lead?: string;
  outcomes?: { title: string; text: string }[];
}

export function CourseOverview({ lead, outcomes }: Props) {
  const { slug, curriculum, error, loading, reload } = useLearn();

  if (loading) return <LoadingPanel label="Loading your course…" />;
  if (error?.status === 403) return <EnrolPanel slug={slug} />;
  if (error?.status === 404) return <NotFoundPanel what="Course" />;
  if (error && !curriculum) return <ErrorPanel error={error} onRetry={reload} />;
  if (!curriculum) return null;

  const { course, modules } = curriculum;
  const lessons = modules.flatMap((m) => m.lessons);
  const totalSec = lessons.reduce((sum, l) => sum + l.durationSec, 0);
  const teachingLessons = modules.reduce((n, m) => n + m.lessonCount, 0);
  const resumeId = course.resumeLessonId ?? lessons[0]?.id ?? null;
  const started = course.completedCount > 0;
  const finished = course.lessonCount > 0 && course.completedCount === course.lessonCount;

  return (
    <div className="w-full max-w-[1440px] mx-auto pb-space-3xl space-y-space-2xl">
      <nav className="flex items-center gap-space-xs font-label-code text-[0.8125rem] text-text-secondary">
        <Link className="hover:text-primary transition-colors" href={ROUTES.myLearning}>
          My Learning
        </Link>
        <span>/</span>
        <span className="text-text-primary">{course.title}</span>
      </nav>

      <div className="relative bg-surface-level-1 rounded-2xl p-space-xl lg:p-space-2xl shadow-xl overflow-hidden">
        <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <h1 className="font-display-hero text-headline-lg lg:text-display-hero text-text-primary tracking-tight leading-[1.08] mb-space-md">
            {course.title}
          </h1>
          {lead && (
            <p className="font-body-legal text-body-legal text-text-secondary leading-relaxed mb-space-lg">{lead}</p>
          )}
          <div className="mb-space-lg max-w-md">
            <div className="flex justify-between font-label-code text-[0.75rem] text-text-muted mb-space-xs">
              <span>
                {course.completedCount}/{course.lessonCount} lessons completed
              </span>
              <span>{course.progressPct}%</span>
            </div>
            <div className="w-full h-2 bg-border-neutral rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full" style={{ width: `${course.progressPct}%` }} />
            </div>
          </div>
          <dl className="flex flex-wrap gap-x-space-xl gap-y-space-sm mb-space-lg">
            {[
              [modules.length, "Modules"],
              [teachingLessons, "Lessons"],
              [Math.round(totalSec / 60), "Minutes"],
            ].map(([n, label]) => (
              <div key={label}>
                <dt className="font-label-caps text-label-caps uppercase text-text-muted">{label}</dt>
                <dd className="font-headline-md text-headline-md text-text-primary">{n}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center gap-space-md">
            {resumeId && !finished && (
              <Button className="gap-space-xs bg-primary-container shadow-md" href={ROUTES.lesson(slug, resumeId)} size="lg">
                <span>{started ? "Resume course" : "Start course"}</span>
                <Icon className="text-[18px]" name="arrow_forward" />
              </Button>
            )}
            {totalSec > 0 && (
              <span className="flex items-center gap-2 text-text-muted font-label-code text-[0.75rem]">
                <Icon className="text-[16px] text-tertiary" name="schedule" />
                {formatDuration(totalSec)} of content
              </span>
            )}
          </div>
        </div>
      </div>

      <section className="space-y-space-md">
        <h2 className="font-headline-md text-headline-md text-text-primary">Course modules</h2>
        <ModuleCards modules={modules} slug={slug} />
      </section>

      {outcomes && outcomes.length > 0 && (
        <section className="space-y-space-md">
          <h2 className="font-headline-md text-headline-md text-text-primary">What you will be able to do</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
            {outcomes.map((o) => (
              <div key={o.title} className="bg-surface-level-1 p-space-lg rounded-xl shadow-sm">
                <h3 className="font-title-card text-title-card text-text-primary mb-1">{o.title}</h3>
                <p className="font-body-muted text-body-muted text-text-secondary leading-relaxed">{o.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {course.legalNotice && (
        <p className="rounded-lg border border-dashed border-border-neutral p-space-md font-body-muted text-body-muted text-text-muted">{course.legalNotice}</p>
      )}
    </div>
  );
}
