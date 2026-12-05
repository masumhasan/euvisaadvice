"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { useLearn } from "@/components/learn/LearnProvider";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/cn";
import { formatDuration } from "@/lib/format";
import type { LessonKind } from "@/types/academy";

export const KIND_ICON: Record<LessonKind, string> = {
  video: "play_circle",
  article: "article",
  quiz: "quiz",
  assignment: "assignment",
};

const ITEM_BASE =
  "flex items-center gap-space-sm px-space-md py-space-sm transition-all font-body-muted text-body-muted border-l-[3px]";
const ITEM_IDLE = "text-on-surface-variant hover:bg-surface-level-2 hover:text-on-surface border-transparent";
const ITEM_ACTIVE = "border-primary-container bg-gold-subtle-fill text-text-primary";

function Note({ children }: { children: ReactNode }) {
  return <p className="p-space-md font-body-muted text-body-muted text-text-secondary">{children}</p>;
}

export function LearnSidebar({ mobileOpen = false, onClose }: { mobileOpen?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const { slug, curriculum, error, loading, reload } = useLearn();
  const progress = curriculum?.course.progressPct ?? 0;
  // Modules the learner opened or closed by hand; the others follow "is this the module I am in".
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileOpen) onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onClose]);

  let body: ReactNode = null;
  if (curriculum) {
    body = curriculum.modules.map((mod) => {
      const here = mod.lessons.some((l) => pathname === ROUTES.lesson(slug, l.id));
      const open = toggled[mod.id] ?? here;
      const finished = mod.lessons.length > 0 && mod.lessons.every((l) => l.completed);
      return (
      <div key={mod.id} className="mb-space-sm">
        <button
          aria-expanded={open}
          className="w-full flex items-center gap-space-xs px-space-md py-space-xs text-left font-label-caps text-label-caps uppercase text-text-muted hover:text-text-primary transition-colors"
          onClick={() => setToggled((t) => ({ ...t, [mod.id]: !open }))}
          type="button"
        >
          <span className="text-primary">{mod.number}</span>
          <span className="flex-1 min-w-0 truncate">{mod.title}</span>
          {finished && <Icon className="text-[16px] text-status-success" filled name="check_circle" />}
          <Icon className={cn("text-[18px] transition-transform", open && "rotate-90")} name="chevron_right" />
        </button>
        {open && mod.lessons.map((lesson) => {
          const href = ROUTES.lesson(slug, lesson.id);
          const active = pathname === href;
          const duration = formatDuration(lesson.durationSec);
          return (
            <Link
              key={lesson.id}
              aria-current={active ? "page" : undefined}
              className={cn(ITEM_BASE, active ? ITEM_ACTIVE : ITEM_IDLE)}
              href={href}
              onClick={onClose}
            >
              <Icon className="text-[18px] text-text-muted" name={KIND_ICON[lesson.kind]} />
              <span className="flex-1 min-w-0 truncate">
                {lesson.kind === "quiz" && lesson.questionCount ? `Module check · ${lesson.questionCount} questions` : lesson.title}
              </span>
              {duration && <span className="font-label-code text-[0.6875rem] text-text-muted">{duration}</span>}
              {lesson.completed && <Icon className="text-[18px] text-status-success" filled name="check_circle" />}
            </Link>
          );
        })}
      </div>
      );
    });
  } else if (loading) {
    body = <Note>Loading course contents…</Note>;
  } else if (error?.status === 403) {
    body = (
      <div className="p-space-md space-y-space-sm">
        <p className="font-body-muted text-body-muted text-text-secondary">Enrol to see the full course contents.</p>
        <Link
          className="inline-flex items-center gap-1 text-primary font-label-interactive hover:underline"
          href={ROUTES.course(slug)}
        >
          View course <Icon className="text-[16px]" name="arrow_forward" />
        </Link>
      </div>
    );
  } else if (error?.status === 404) {
    body = <Note>Course not found.</Note>;
  } else if (error) {
    body = (
      <div className="p-space-md space-y-space-sm">
        <p className="font-body-muted text-body-muted text-status-danger">{error.message}</p>
        <button className="text-primary font-label-interactive hover:underline cursor-pointer" onClick={reload} type="button">
          Try again
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Mobile backdrop */}
      <div
        aria-hidden="true"
        className={cn(
          "fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300",
          mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
        )}
        onClick={onClose}
      />

      {/* Sidebar Drawer */}
      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 w-80 max-w-[85vw] bg-surface-level-1 border-r border-border-neutral z-50 lg:z-40 flex flex-col overflow-y-auto transition-transform duration-300 ease-in-out shadow-2xl lg:shadow-none",
          "lg:top-20 lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="p-space-md border-b border-border-neutral">
          <div className="flex items-center justify-between mb-space-xs gap-space-sm">
            <Link
              className="font-label-caps text-label-caps text-primary uppercase truncate hover:underline"
              href={ROUTES.courseOverview(slug)}
              onClick={onClose}
            >
              {curriculum?.course.title ?? "Course contents"}
            </Link>
            <button
              aria-label="Close course contents"
              className="lg:hidden p-1 rounded-md text-text-muted hover:text-text-primary hover:bg-surface-level-2 transition-colors cursor-pointer"
              onClick={onClose}
              type="button"
            >
              <Icon className="text-[18px]" name="close" />
            </button>
          </div>
          {curriculum && (
            <>
              <span className="font-label-code text-[0.75rem] text-text-muted">
                {curriculum.course.completedCount}/{curriculum.course.lessonCount} lessons · {progress}% completed
              </span>
              <div className="w-full h-1.5 mt-space-xs bg-border-neutral rounded-full overflow-hidden">
                <div className="h-full bg-primary-container rounded-full" style={{ width: `${progress}%` }} />
              </div>
            </>
          )}
        </div>
        <nav className="flex-1 py-space-sm">{body}</nav>
        <div className="p-space-md border-t border-border-neutral bg-surface-level-2">
          <Link
            className="flex items-center gap-space-sm text-text-secondary hover:text-text-primary"
            href={ROUTES.myLearning}
            onClick={onClose}
          >
            <Icon className="text-primary text-[20px]" name="school" />
            <span className="font-label-interactive text-[0.8125rem]">My Learning</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
