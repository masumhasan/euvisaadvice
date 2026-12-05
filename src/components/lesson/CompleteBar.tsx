"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLearn } from "@/components/learn/LearnProvider";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import { api, ApiError } from "@/lib/api";
import type { LessonContent } from "@/types/academy";

/** Where "continue" leads: the next lesson, or the completion screen after the last one. */
export function nextHref(slug: string, lesson: LessonContent): string {
  return lesson.nextLessonId ? ROUTES.lesson(slug, lesson.nextLessonId) : ROUTES.complete(slug);
}

export function CompleteBar({ slug, lesson }: { slug: string; lesson: LessonContent }) {
  const router = useRouter();
  const { reload } = useLearn();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function complete() {
    setBusy(true);
    setError(null);
    try {
      await api(`/academy/lessons/${lesson.id}/progress`, { body: { completed: true } });
      reload();
    } catch (err) {
      // Free-preview viewers are not enrolled (403): nothing to save, just move on.
      if (!(err instanceof ApiError && err.status === 403)) {
        setError(err instanceof Error ? err.message : "Could not save your progress.");
        setBusy(false);
        return;
      }
    }
    router.push(nextHref(slug, lesson));
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-space-md mt-space-xl pt-space-lg border-t border-border-neutral">
      <p aria-live="polite" className="font-body-muted text-body-muted text-status-danger">
        {error}
      </p>
      <Button className="px-space-lg py-2.5 gap-2 shadow-lg shadow-primary-container/20" disabled={busy} onClick={complete}>
        <Icon className="text-[18px]" name={lesson.progress.completed ? "arrow_forward" : "check_circle"} />
        <span>
          {lesson.progress.completed
            ? "Continue"
            : lesson.nextLessonKind === "quiz"
              ? "Mark done · Module check"
              : lesson.nextLessonId
                ? "Mark done & continue"
                : "Mark done & finish"}
        </span>
      </Button>
    </div>
  );
}
