"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { formatDuration } from "@/lib/format";
import type { CourseDetail, LessonKind, PublicLesson, PublicModule } from "@/types/academy";

const LESSON_ICONS: Record<LessonKind, string> = {
  video: "play_circle",
  article: "article",
  quiz: "quiz",
  assignment: "assignment",
};

function LessonRow({ lesson }: { lesson: PublicLesson }) {
  const preview = lesson.freePreview;
  const duration = formatDuration(lesson.durationSec);
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 p-space-sm rounded-md",
        preview ? "bg-gold-subtle-fill border-l-2 border-primary" : "hover:bg-surface-level-2 transition-colors",
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <Icon
          className={cn("text-[18px]", preview ? "text-primary" : "text-text-secondary")}
          name={LESSON_ICONS[lesson.kind]}
        />
        <span className={cn("font-body-default text-[0.875rem] truncate", preview ? "text-text-primary font-medium" : "text-on-surface")}>
          {lesson.title}
        </span>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {duration && <span className="text-text-muted text-[11px] font-label-code">{duration}</span>}
        {preview ? (
          <span className="px-2 py-0.5 rounded text-[10px] font-label-code uppercase tracking-wider bg-primary text-on-primary">
            Free preview
          </span>
        ) : (
          <Icon className="text-text-muted text-[16px]" name="lock" />
        )}
      </div>
    </div>
  );
}

interface ModuleProps {
  module: PublicModule;
  expanded: boolean;
  onToggle: () => void;
}

function ModuleItem({ module, expanded, onToggle }: ModuleProps) {
  const seconds = module.lessons.reduce((sum, l) => sum + l.durationSec, 0);
  const duration = formatDuration(seconds);
  const lessonCount = module.lessons.filter((l) => l.kind !== "quiz").length;
  return (
    <div className="rounded-lg border border-border-neutral overflow-hidden bg-surface-level-1">
      <button
        aria-expanded={expanded}
        className="w-full flex items-center justify-between p-space-md bg-surface-level-2 text-left transition-colors hover:bg-surface-elevated"
        onClick={onToggle}
        type="button"
      >
        <div className="flex items-center gap-space-sm">
          <Icon
            className={cn("text-[20px]", expanded ? "text-primary" : "text-text-secondary")}
            name={expanded ? "expand_circle_down" : "chevron_right"}
          />
          <div>
            <span className="font-title-card text-[0.9375rem] text-text-primary">
              <span className="font-label-code text-primary mr-2">{module.number}</span>
              {module.title}
            </span>
            <p className="font-body-muted text-text-muted text-[0.8125rem]">
              {lessonCount} {lessonCount === 1 ? "lesson" : "lessons"}
              {duration && ` • ${duration}`}
            </p>
            {module.promise && <p className="font-body-muted text-text-secondary text-[0.8125rem] mt-0.5">{module.promise}</p>}
          </div>
        </div>
      </button>
      {expanded && (
        <div className="p-space-xs space-y-1 bg-surface-base/60">
          {module.lessons.map((lesson) => (
            <LessonRow key={lesson.id} lesson={lesson} />
          ))}
        </div>
      )}
    </div>
  );
}

export function CurriculumAccordion({ course }: { course: CourseDetail }) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(course.modules.slice(0, 1).map((m) => m.id)));
  const allExpanded = expanded.size === course.modules.length;

  const toggle = (id: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <section className="space-y-space-md scroll-mt-28" id="curriculum">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs border-b border-border-neutral pb-space-sm">
        <div>
          <h2 className="font-headline-sm text-headline-sm text-text-primary">Curriculum</h2>
          <p className="font-body-muted text-body-muted text-text-secondary">
            {course.moduleCount} {course.moduleCount === 1 ? "module" : "modules"} • {course.lessonCount}{" "}
            {course.lessonCount === 1 ? "lesson" : "lessons"}
            {course.durationSec > 0 && ` • ${formatDuration(course.durationSec)}`}
          </p>
        </div>
        <button
          className="self-start sm:self-auto font-label-interactive text-label-interactive text-primary hover:text-gold-hover flex items-center gap-1 transition-colors"
          onClick={() => setExpanded(allExpanded ? new Set() : new Set(course.modules.map((m) => m.id)))}
          type="button"
        >
          <Icon className="text-[16px]" name="unfold_more" />
          <span>{allExpanded ? "Collapse all" : "Expand all"}</span>
        </button>
      </div>
      <div className="space-y-space-xs">
        {course.modules.map((module) => (
          <ModuleItem
            key={module.id}
            expanded={expanded.has(module.id)}
            module={module}
            onToggle={() => toggle(module.id)}
          />
        ))}
      </div>
    </section>
  );
}
