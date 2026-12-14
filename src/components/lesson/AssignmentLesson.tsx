"use client";

import { useState, type FormEvent } from "react";
import { useLearn } from "@/components/learn/LearnProvider";
import { useAction } from "@/components/studio/common/useAction";
import { INPUT_CLASS } from "@/components/studio/forms/Field";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { LessonContent, LessonSubmission } from "@/types/academy";
import { nextHref } from "./CompleteBar";
import { isStructured, LessonSections } from "./LessonSections";
import { Markdown } from "./Markdown";

/** Instructions, a text answer box, and the instructor's feedback once it is reviewed. Submitting completes the lesson. */
export function AssignmentLesson({ slug, lesson }: { slug: string; lesson: LessonContent }) {
  const { reload } = useLearn();
  const [submission, setSubmission] = useState<LessonSubmission | null>(lesson.submission);
  const [text, setText] = useState(lesson.submission?.text ?? "");
  const send = useAction();

  async function submit(e: FormEvent) {
    e.preventDefault();
    const res = await send.run(() => api<{ submission: LessonSubmission }>(`/academy/lessons/${lesson.id}/submission`, { body: { text } }));
    if (res) {
      setSubmission(res.submission);
      reload();
    }
  }

  return (
    <div className="max-w-3xl space-y-space-lg">
      {isStructured(lesson) && <LessonSections lesson={lesson} />}
      <article className="bg-surface-level-1 rounded-xl p-space-xl shadow-xl">
        {lesson.body ? <Markdown>{lesson.body}</Markdown> : <p className="font-body-muted text-body-muted text-text-secondary">No instructions yet.</p>}
      </article>

      <form className="bg-surface-level-1 rounded-xl p-space-lg shadow-xl space-y-space-sm" onSubmit={submit}>
        <label className="font-title-card text-title-card text-text-primary" htmlFor="answer">
          Your answer
        </label>
        <textarea className={`${INPUT_CLASS} min-h-[200px]`} id="answer" maxLength={10000} onChange={(e) => setText(e.target.value)} required value={text} />
        {send.error && (
          <p className="font-body-muted text-body-muted text-status-danger" role="alert">
            {send.error}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <p className="font-label-code text-[0.75rem] text-text-muted">
            {submission ? `Submitted ${formatDate(submission.updatedAt, true)}. You can edit and resubmit.` : "Submitting marks this lesson complete."}
          </p>
          <Button disabled={send.busy || !text.trim()} type="submit">
            {send.busy ? "Sending…" : submission ? "Resubmit" : "Submit"}
          </Button>
        </div>
      </form>

      {submission?.feedback && (
        <div className="bg-status-success-bg rounded-xl p-space-lg flex items-start gap-space-md" aria-live="polite">
          <Icon className="text-status-success text-[28px]" name="rate_review" />
          <div>
            <p className="font-title-card text-title-card text-text-primary">Instructor feedback</p>
            <p className="font-body-default text-body-default text-text-secondary whitespace-pre-line">{submission.feedback}</p>
          </div>
        </div>
      )}

      {submission && (
        <div className="flex justify-end pb-space-xl">
          <Button className="gap-2" href={nextHref(slug, lesson)}>
            <span>Continue</span>
            <Icon className="text-[18px]" name="arrow_forward" />
          </Button>
        </div>
      )}
    </div>
  );
}
