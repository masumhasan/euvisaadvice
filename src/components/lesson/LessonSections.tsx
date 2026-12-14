"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { api, mediaUrl } from "@/lib/api";
import { formatBytes } from "@/lib/studio";
import { cn } from "@/lib/cn";
import type { LessonContent } from "@/types/academy";
import { InlineMarkdown } from "./InlineMarkdown";

/** True when the lesson uses the structured layout (hook, key points, mistake, checklist, sources). */
export const isStructured = (l: LessonContent): boolean => !!(l.hook || l.points.length || l.mistake || l.checklist.length || l.sources.length || l.downloads.length);

const SAFE_LINK = /^https?:\/\//i;

/** "Do this before you move on": ticks are saved per learner (best effort: free-preview viewers are not enrolled). */
function Checklist({ lesson }: { lesson: LessonContent }) {
  const [ticked, setTicked] = useState<number[]>(lesson.progress.checks);

  function toggle(i: number) {
    const next = ticked.includes(i) ? ticked.filter((x) => x !== i) : [...ticked, i];
    setTicked(next);
    void api(`/academy/lessons/${lesson.id}/progress`, { body: { checks: next } }).catch(() => undefined);
  }

  return (
    <section className="space-y-space-sm">
      <h3 className="font-title-card text-title-card text-text-primary">Do this before you move on</h3>
      <ul className="space-y-space-xs">
        {lesson.checklist.map((item, i) => {
          const on = ticked.includes(i);
          return (
            <li key={i}>
              <button
                aria-pressed={on}
                className={cn("w-full flex items-start gap-space-sm text-left rounded-lg p-space-sm transition-colors", on ? "bg-gold-subtle-fill" : "bg-surface-level-1 hover:bg-surface-level-2")}
                onClick={() => toggle(i)}
                type="button"
              >
                <span className={cn("mt-0.5 w-5 h-5 shrink-0 rounded border flex items-center justify-center", on ? "bg-primary border-primary text-on-primary" : "border-border-neutral text-transparent")}>
                  <Icon className="text-[14px]" name="check" />
                </span>
                <span className={cn("font-body-default text-body-default", on ? "text-text-primary" : "text-text-secondary")}>
                  <InlineMarkdown>{item}</InlineMarkdown>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Hook, key points, "the mistake that costs people months", checklist and sources, in the course's lesson order. */
export function LessonSections({ lesson }: { lesson: LessonContent }) {
  return (
    <div className="space-y-space-xl max-w-3xl">
      {lesson.hook && (
        <p className="font-body-legal text-body-legal text-text-primary leading-relaxed">
          <InlineMarkdown>{lesson.hook}</InlineMarkdown>
        </p>
      )}

      {lesson.points.length > 0 && (
        <ul className="space-y-space-sm">
          {lesson.points.map((p, i) => (
            <li key={i} className="flex gap-space-sm font-body-default text-body-default text-on-surface-variant leading-relaxed">
              <span aria-hidden="true" className="mt-2.5 w-1.5 h-1.5 shrink-0 rounded-full bg-primary" />
              <span>
                <InlineMarkdown>{p}</InlineMarkdown>
              </span>
            </li>
          ))}
        </ul>
      )}

      {lesson.mistake && (
        <aside className="flex gap-space-md rounded-xl border border-status-warning/40 bg-status-warning-bg p-space-lg">
          <Icon className="text-status-warning text-[24px] shrink-0" name="warning" />
          <div className="space-y-1">
            <h4 className="font-title-card text-title-card text-text-primary">The mistake that costs people months</h4>
            <p className="font-body-default text-body-default text-text-secondary leading-relaxed">
              <InlineMarkdown>{lesson.mistake}</InlineMarkdown>
            </p>
          </div>
        </aside>
      )}

      {lesson.checklist.length > 0 && <Checklist key={lesson.id} lesson={lesson} />}

      {lesson.downloads.length > 0 && (
        <section className="space-y-space-sm">
          <h3 className="font-title-card text-title-card text-text-primary">Downloads</h3>
          <ul className="space-y-space-xs">
            {lesson.downloads.map((d, i) => (
              <li key={i}>
                <a className="flex items-center gap-space-sm rounded-lg bg-surface-level-1 hover:bg-surface-level-2 p-space-sm transition-colors" download href={mediaUrl(d.url) ?? undefined}>
                  <Icon className="text-primary text-[24px]" name="picture_as_pdf" />
                  <span className="flex-1 font-body-default text-body-default text-text-primary">{d.title}</span>
                  <span className="font-label-code text-label-code text-text-muted">PDF · {formatBytes(d.size)}</span>
                  <Icon className="text-text-muted text-[20px]" name="download" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {lesson.sources.length > 0 && (
        <section className="space-y-space-xs border-t border-border-neutral pt-space-md">
          <h4 className="font-label-caps text-label-caps uppercase tracking-wider text-text-muted">Sources for this lesson</h4>
          <ol className="list-decimal pl-5 space-y-1 font-body-muted text-body-muted text-text-secondary">
            {lesson.sources.map((s, i) => (
              <li key={i}>
                {s.title} —{" "}
                {SAFE_LINK.test(s.url) ? (
                  <a className="text-primary underline break-all hover:text-gold-hover" href={s.url} rel="noreferrer noopener" target="_blank">
                    {s.url}
                  </a>
                ) : (
                  <span className="break-all">{s.url}</span>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
