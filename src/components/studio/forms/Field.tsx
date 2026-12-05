import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

export const INPUT_CLASS =
  "w-full bg-surface-level-1 text-text-primary placeholder-text-muted px-space-md py-2.5 rounded-lg font-body-default text-body-default focus:outline-none focus:bg-surface-container-high transition-all";

interface FieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}

export function Field({ label, htmlFor, required, hint, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="font-label-interactive text-label-interactive text-text-primary flex items-center gap-1.5" htmlFor={htmlFor}>
        <span>{label}</span>
        {required && <span className="text-primary">*</span>}
      </label>
      {children}
      {hint && <p className="font-label-caps text-label-caps text-text-muted uppercase">{hint}</p>}
    </div>
  );
}

interface SelectFieldProps<T extends string> {
  id: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  className?: string;
}

/** Controlled select. */
export function SelectField<T extends string>({ id, value, onChange, options, className }: SelectFieldProps<T>) {
  return (
    <div className="relative">
      <select
        className={cn(INPUT_CLASS, "appearance-none cursor-pointer pr-10", className)}
        id={id}
        onChange={(e) => onChange(e.target.value as T)}
        value={value}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted text-[20px]" name="unfold_more" />
    </div>
  );
}

interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  size?: "md" | "sm";
}

/** Accessible switch built on a visually hidden checkbox. */
export function Toggle({ label, checked, onChange, disabled, size = "md" }: ToggleProps) {
  const track = size === "md" ? "w-12 h-6 after:h-5 after:w-5" : "w-10 h-5 after:h-4 after:w-4";
  return (
    <label className={cn("relative inline-flex items-center shrink-0", disabled ? "opacity-50" : "cursor-pointer")}>
      <input aria-label={label} checked={checked} className="sr-only peer" disabled={disabled} onChange={(e) => onChange(e.target.checked)} type="checkbox" />
      <div
        className={cn(
          "bg-surface-container-highest rounded-full peer peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-checked:bg-primary-container peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-text-primary after:rounded-full after:transition-all",
          track,
        )}
      />
    </label>
  );
}
