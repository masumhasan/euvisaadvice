import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-space-xs py-space-xl text-text-secondary" role="status">
      <Icon className="text-primary text-[22px] animate-pulse" name="progress_activity" />
      <span className="font-body-muted text-body-muted">{label}</span>
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-space-sm py-space-xl text-center" role="alert">
      <Icon className="text-status-danger text-[28px]" name="error" />
      <p className="font-body-muted text-body-muted text-text-secondary max-w-md">{error.message}</p>
      {onRetry && (
        <Button onClick={onRetry} size="sm" variant="secondary">
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ icon = "inbox", title, text, action }: { icon?: string; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-space-xs py-space-xl text-center">
      <Icon className="text-text-muted text-[32px]" name={icon} />
      <h3 className="font-title-card text-title-card text-text-primary">{title}</h3>
      {text && <p className="font-body-muted text-body-muted text-text-secondary max-w-md">{text}</p>}
      {action && <div className="mt-space-xs">{action}</div>}
    </div>
  );
}

/** Inline mutation error (validation, 409, 422 ...). */
export function InlineError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="font-body-muted text-body-muted text-status-danger bg-status-danger-bg rounded-lg px-space-sm py-space-xs" role="alert">
      {message}
    </p>
  );
}
