"use client";

import { useLearn } from "@/components/learn/LearnProvider";
import { EnrolPanel, ErrorPanel, LoadingPanel, NotFoundPanel } from "@/components/learn/StatePanels";
import { QuizView } from "@/components/quiz/QuizView";
import { useApi } from "@/lib/useApi";
import type { LessonContent } from "@/types/academy";
import { ArticleLesson } from "./ArticleLesson";
import { AudioPlayerCard } from "./AudioPlayerCard";
import { AssignmentLesson } from "./AssignmentLesson";
import { LessonHeader } from "./LessonHeader";
import { mediaUrl } from "@/lib/api";
import { VideoLesson } from "./VideoLesson";

/** One route for every lesson; the lesson kind selects the template. Works for free-preview viewers too. */
export function LessonView({ lessonId }: { lessonId: string }) {
  const { slug, curriculum } = useLearn();
  const { data, error, loading, reload } = useApi<{ lesson: LessonContent }>(`/academy/lessons/${lessonId}`);

  if (loading) return <LoadingPanel label="Loading lesson…" />;
  if (error?.status === 403) return <EnrolPanel slug={slug} />;
  if (error?.status === 404) return <NotFoundPanel what="Lesson" />;
  if (error) return <ErrorPanel error={error} onRetry={reload} />;
  if (!data) return null;

  const { lesson } = data;
  return (
    <div className="w-full max-w-[1440px] mx-auto" key={lesson.id}>
      <LessonHeader courseTitle={curriculum?.course.title} lesson={lesson} slug={slug} />
      {lesson.audio && lesson.kind !== "video" && lesson.kind !== "quiz" && (
        <div className="max-w-3xl mb-space-lg">
          <AudioPlayerCard src={mediaUrl(lesson.audio.url) ?? ""} />
        </div>
      )}
      {lesson.kind === "video" && <VideoLesson lesson={lesson} slug={slug} />}
      {lesson.kind === "quiz" && <QuizView lesson={lesson} slug={slug} />}
      {lesson.kind === "article" && <ArticleLesson lesson={lesson} slug={slug} />}
      {lesson.kind === "assignment" && <AssignmentLesson lesson={lesson} slug={slug} />}
      {curriculum?.course.legalNotice && (
        <p className="mt-space-xl mb-space-xl max-w-3xl rounded-lg border border-dashed border-border-neutral p-space-md font-body-muted text-body-muted text-text-muted">
          {curriculum.course.legalNotice}
        </p>
      )}
    </div>
  );
}
