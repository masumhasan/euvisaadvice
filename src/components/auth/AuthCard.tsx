import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

interface Props {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

/** Centered card used by the sign-in and register pages. */
export function AuthCard({ title, subtitle, children, footer }: Props) {
  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center px-gutter-sm py-space-2xl">
      <div className="w-full max-w-[460px]">
      <div className="bg-surface-level-1 rounded-2xl border border-gold-hairline p-space-lg shadow-xl">
        <div className="flex flex-col items-center text-center gap-space-xs mb-space-lg">
          <span className="w-12 h-12 rounded-full bg-gold-subtle-fill border border-gold-hairline flex items-center justify-center">
            <Icon className="text-primary text-[24px]" name="school" />
          </span>
          <h1 className="font-headline-md text-headline-md text-text-primary tracking-tight">{title}</h1>
          <p className="font-body-muted text-body-muted text-text-secondary">{subtitle}</p>
        </div>
        {children}
      </div>
      {footer && <div className="mt-space-md text-center font-body-muted text-body-muted text-text-secondary">{footer}</div>}
      </div>
    </div>
  );
}

export function FormError({ message }: { message: string }) {
  return (
    <p className="rounded-lg bg-status-danger-bg text-status-danger px-space-md py-2 font-body-muted text-body-muted" role="alert">
      {message}
    </p>
  );
}
