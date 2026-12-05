import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import type { ApiError } from "@/lib/api";

function Panel({ icon, title, children }: { icon: string; title: string; children: ReactNode }) {
  return (
    <div className="max-w-xl mx-auto mt-space-2xl bg-surface-level-1 rounded-2xl p-space-xl text-center shadow-xl flex flex-col items-center gap-space-sm">
      <Icon className="text-primary text-[40px]" name={icon} />
      <h1 className="font-headline-md text-headline-md text-text-primary">{title}</h1>
      {children}
    </div>
  );
}

export function LoadingPanel({ label }: { label: string }) {
  return (
    <div className="mt-space-2xl flex flex-col items-center gap-space-sm">
      <Icon className="text-primary text-[32px] animate-pulse" name="progress_activity" />
      <p className="font-body-muted text-body-muted text-text-secondary">{label}</p>
    </div>
  );
}

export function EnrolPanel({ slug }: { slug: string }) {
  return (
    <Panel icon="lock" title="Enrol to start learning">
      <p className="font-body-muted text-body-muted text-text-secondary">
        This content is part of a course you are not enrolled in yet.
      </p>
      <Button className="mt-space-sm" href={ROUTES.course(slug)}>
        View course
      </Button>
    </Panel>
  );
}

export function NotFoundPanel({ what }: { what: "Course" | "Lesson" }) {
  return (
    <Panel icon="search_off" title={`${what} not found`}>
      <p className="font-body-muted text-body-muted text-text-secondary">
        It may have been unpublished or the link may be wrong.
      </p>
      <Button className="mt-space-sm" href={ROUTES.myLearning} variant="secondary">
        Go to My Learning
      </Button>
    </Panel>
  );
}

export function ErrorPanel({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  return (
    <Panel icon="error" title="Something went wrong">
      <p className="font-body-muted text-body-muted text-status-danger">{error.message}</p>
      <Button className="mt-space-sm" onClick={onRetry} variant="secondary">
        Try again
      </Button>
    </Panel>
  );
}
