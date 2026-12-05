import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Page wrapper + title block shared by every studio screen. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("p-4 sm:p-space-lg space-y-space-lg max-w-[1440px] mx-auto w-full", className)}>{children}</div>;
}

export function PageHeader({ eyebrow, title, text, actions }: { eyebrow?: string; title: string; text?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
      <div className="space-y-1 min-w-0">
        {eyebrow && <span className="font-label-caps text-label-caps text-primary uppercase tracking-widest">{eyebrow}</span>}
        <h1 className="font-headline-md text-headline-md text-text-primary tracking-tight break-words">{title}</h1>
        {text && <p className="font-body-muted text-body-muted text-text-secondary max-w-3xl">{text}</p>}
      </div>
      {actions && <div className="flex items-center gap-space-xs flex-wrap">{actions}</div>}
    </div>
  );
}

/** Standard dark card. */
export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("bg-surface-level-2 rounded-xl border border-gold-hairline p-space-lg", className)}>{children}</div>;
}
