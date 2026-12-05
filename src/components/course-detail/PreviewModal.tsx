"use client";

import Link from "next/link";
import { useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import { mediaUrl } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { LessonContent } from "@/types/academy";

interface PreviewModalProps {
  lessonId: string;
  title: string;
  signedIn: boolean;
  /** Where a visitor returns to after signing in. */
  nextPath: string;
  onClose: () => void;
}

function Body({ lessonId, signedIn, nextPath }: Omit<PreviewModalProps, "title" | "onClose">) {
  const { data, error, loading, reload } = useApi<{ lesson: LessonContent }>(
    signedIn ? `/academy/lessons/${lessonId}` : null,
  );

  if (!signedIn) {
    return (
      <div className="p-space-xl text-center space-y-space-sm">
        <p className="font-body-default text-text-secondary">Sign in to watch this free preview.</p>
        <Link
          className="inline-block px-4 py-2 rounded bg-primary text-on-primary font-label-interactive text-label-interactive hover:bg-gold-hover transition-colors"
          href={`${ROUTES.login}?next=${encodeURIComponent(nextPath)}`}
        >
          Sign in
        </Link>
      </div>
    );
  }
  if (error) {
    return (
      <div className="p-space-xl text-center space-y-space-sm">
        <p className="text-status-danger" role="alert">
          {error.message}
        </p>
        <button className="text-primary underline" onClick={reload} type="button">
          Try again
        </button>
      </div>
    );
  }
  if (loading || !data) {
    return <p className="p-space-xl text-center text-text-secondary animate-pulse">Loading preview…</p>;
  }

  const { lesson } = data;
  const video = mediaUrl(lesson.video?.url);
  return video ? (
    <video autoPlay className="w-full aspect-video bg-black" controls src={video} />
  ) : lesson.body ? (
    <div className="p-space-lg max-h-[60vh] overflow-y-auto text-text-secondary font-body-default space-y-space-sm [&_h1]:text-text-primary [&_h2]:text-text-primary [&_h3]:text-text-primary [&_a]:text-primary [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5">
      <ReactMarkdown>{lesson.body}</ReactMarkdown>
    </div>
  ) : (
    <p className="p-space-xl text-center text-text-secondary">This preview has no content yet.</p>
  );
}

export function PreviewModal({ title, onClose, ...rest }: PreviewModalProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && !document.fullscreenElement && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-[60] bg-surface-base/90 backdrop-blur-md flex items-center justify-center p-gutter"
      onClick={onClose}
      role="dialog"
    >
      <div
        className="relative w-full max-w-4xl bg-surface-level-1 border border-gold-hairline rounded-xl overflow-hidden shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="p-space-md border-b border-border-neutral flex items-center justify-between bg-surface-level-2">
          <div className="flex items-center gap-2 min-w-0">
            <Icon className="text-primary text-[20px]" name="play_circle" />
            <span className="font-title-card text-text-primary text-[0.9375rem] truncate">Free preview: {title}</span>
          </div>
          <button
            aria-label="Close preview"
            className="text-text-muted hover:text-text-primary p-1 rounded transition-colors"
            onClick={onClose}
            type="button"
          >
            <Icon className="text-[22px]" name="close" />
          </button>
        </div>
        <Body {...rest} />
      </div>
    </div>
  );
}
