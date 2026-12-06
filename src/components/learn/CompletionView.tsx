"use client";

import Link from "next/link";
import { useLearn } from "@/components/learn/LearnProvider";
import { EnrolPanel, ErrorPanel, LoadingPanel, NotFoundPanel } from "@/components/learn/StatePanels";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";

/** Shown after the last lesson. */
export function CompletionView() {
  const { slug, curriculum, error, loading, reload } = useLearn();

  if (loading) return <LoadingPanel label="Checking your progress…" />;
  if (error?.status === 403) return <EnrolPanel slug={slug} />;
  if (error?.status === 404) return <NotFoundPanel what="Course" />;
  if (error && !curriculum) return <ErrorPanel error={error} onRetry={reload} />;
  if (!curriculum) return null;

  const { course } = curriculum;
  if (course.lessonCount === 0 || course.completedCount < course.lessonCount) {
    return (
      <div className="max-w-xl mx-auto mt-space-2xl bg-surface-level-1 rounded-2xl p-space-xl text-center shadow-xl space-y-space-sm">
        <Icon className="text-primary text-[40px]" name="flag" />
        <h1 className="font-headline-md text-headline-md text-text-primary">Almost there</h1>
        <p className="font-body-muted text-body-muted text-text-secondary">
          You have completed {course.completedCount} of {course.lessonCount} lessons. Finish the rest to complete the course.
        </p>
        <Button href={ROUTES.courseOverview(slug)}>Back to the course</Button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto mt-space-2xl bg-surface-level-1 rounded-2xl p-space-xl text-center shadow-xl space-y-space-sm">
      <Icon className="text-primary text-[44px]" name="celebration" />
      <h1 className="font-headline-lg text-headline-lg text-text-primary">Course complete</h1>
      <p className="font-body-muted text-body-muted text-text-secondary">You finished every lesson of {course.title}.</p>
      <div className="flex flex-wrap justify-center gap-space-sm pt-space-sm">
        <Button href={ROUTES.myLearning}>My Learning</Button>
        <Link className="self-center font-body-muted text-body-muted text-text-secondary hover:text-primary" href={ROUTES.courses}>
          Browse more courses
        </Link>
      </div>
    </div>
  );
}
