"use client";

import { useRef } from "react";
import { useLearn } from "@/components/learn/LearnProvider";
import { Icon } from "@/components/ui/Icon";
import { api, mediaUrl } from "@/lib/api";
import type { LessonContent } from "@/types/academy";
import { CompleteBar } from "./CompleteBar";
import { isStructured, LessonSections } from "./LessonSections";
import { Markdown } from "./Markdown";

const SAVE_EVERY_MS = 10_000;

/** Progress saving is best-effort (free-preview viewers get 403), so failures are ignored. */
function saveProgress(lessonId: string, body: { positionSec?: number; completed?: boolean }): Promise<unknown> {
  return api(`/academy/lessons/${lessonId}/progress`, { body }).catch(() => undefined);
}

export function VideoLesson({ slug, lesson }: { slug: string; lesson: LessonContent }) {
  const { reload } = useLearn();
  const lastSaved = useRef(0);
  const src = mediaUrl(lesson.video?.url);

  return (
    <>
      <div className="aspect-video w-full bg-black rounded-xl overflow-hidden shadow-xl flex items-center justify-center">
        {src ? (
          <video
            className="w-full h-full"
            controls
            controlsList="nodownload"
            onEnded={() => void saveProgress(lesson.id, { completed: true }).then(reload)}
            onLoadedMetadata={(e) => {
              const el = e.currentTarget;
              const resumeAt = lesson.progress.positionSec;
              if (!lesson.progress.completed && resumeAt > 0 && resumeAt < el.duration - 5) el.currentTime = resumeAt;
            }}
            onPause={(e) => {
              if (!e.currentTarget.ended) void saveProgress(lesson.id, { positionSec: Math.floor(e.currentTarget.currentTime) });
            }}
            onPlay={() => {
              lastSaved.current = Date.now();
            }}
            onTimeUpdate={(e) => {
              const now = Date.now();
              if (now - lastSaved.current < SAVE_EVERY_MS) return;
              lastSaved.current = now;
              void saveProgress(lesson.id, { positionSec: Math.floor(e.currentTarget.currentTime) });
            }}
            playsInline
            preload="metadata"
            src={src}
          />
        ) : (
          <div className="flex flex-col items-center gap-space-xs text-text-secondary">
            <Icon className="text-[40px] text-text-muted" name="hourglass_top" />
            <p className="font-body-default text-body-default">Video coming soon</p>
          </div>
        )}
      </div>
      {isStructured(lesson) && (
        <div className="mt-space-xl">
          <LessonSections lesson={lesson} />
        </div>
      )}
      {lesson.body && (
        <div className="mt-space-xl max-w-3xl">
          <Markdown>{lesson.body}</Markdown>
        </div>
      )}
      <CompleteBar lesson={lesson} slug={slug} />
    </>
  );
}
