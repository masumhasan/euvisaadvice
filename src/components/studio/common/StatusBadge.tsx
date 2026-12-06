import { cn } from "@/lib/cn";

const TONES = {
  success: "bg-status-success-bg text-status-success",
  warning: "bg-status-warning-bg text-status-warning",
  danger: "bg-status-danger-bg text-status-danger",
  muted: "bg-surface-container-high text-text-secondary",
} as const;

const STATUS_TONE: Record<string, keyof typeof TONES> = {
  published: "success",
  paid: "success",
  ready: "success",
  draft: "warning",
  pending: "warning",
  uploaded: "warning",
  failed: "danger",
  disputed: "danger",
  refunded: "muted",
};

/** Pill for course/book/order/asset status. Unknown values render neutral. */
export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full font-label-code text-[11px] font-semibold capitalize",
        TONES[STATUS_TONE[status] ?? "muted"],
        className,
      )}
    >
      {status}
    </span>
  );
}
