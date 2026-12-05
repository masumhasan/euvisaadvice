import type { LessonContent } from "@/types/academy";
import { CompleteBar } from "./CompleteBar";
import { isStructured, LessonSections } from "./LessonSections";
import { Markdown } from "./Markdown";

/** Article lessons: Markdown text plus the complete bar. Assignments have their own template (AssignmentLesson). */
export function ArticleLesson({ slug, lesson }: { slug: string; lesson: LessonContent }) {
  return (
    <>
      {isStructured(lesson) && <LessonSections lesson={lesson} />}
      {(lesson.body || !isStructured(lesson)) && (
        <article className="bg-surface-level-1 rounded-xl p-space-xl shadow-xl max-w-3xl mt-space-lg">
          {lesson.body ? (
            <Markdown>{lesson.body}</Markdown>
          ) : (
            <p className="font-body-muted text-body-muted text-text-secondary">This lesson has no content yet.</p>
          )}
        </article>
      )}
      <CompleteBar lesson={lesson} slug={slug} />
    </>
  );
}
