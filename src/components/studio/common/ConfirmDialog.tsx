"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { InlineError } from "./AsyncState";

interface Props {
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  /** Backend refusal (e.g. 409) shown inside the dialog. */
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Render conditionally: `{target && <ConfirmDialog ... />}`. Escape cancels. */
export function ConfirmDialog({ title, message, confirmLabel = "Delete", busy, error, onConfirm, onCancel }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-space-md" onClick={onCancel}>
      <div
        aria-modal="true"
        className="bg-surface-level-2 border border-gold-hairline rounded-xl p-space-lg max-w-md w-full space-y-space-md shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
      >
        <h2 className="font-title-card text-title-card text-text-primary">{title}</h2>
        <p className="font-body-default text-body-default text-text-secondary">{message}</p>
        <InlineError message={error ?? null} />
        <div className="flex justify-end gap-space-xs">
          <Button onClick={onCancel} variant="ghost">
            Cancel
          </Button>
          <button className="px-4 py-2 rounded-lg bg-status-danger text-text-primary font-label-interactive text-label-interactive hover:opacity-90 disabled:opacity-50" disabled={busy} onClick={onConfirm} type="button">
            {busy ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
