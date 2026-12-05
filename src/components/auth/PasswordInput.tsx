"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Icon } from "@/components/ui/Icon";
import { INPUT_CLASS } from "@/components/studio/forms/Field";

/** Password field with a show/hide toggle. Takes the same props as a normal input. */
export function PasswordInput({ className, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input {...props} className={`${className ?? INPUT_CLASS} pr-12`} type={visible ? "text" : "password"} />
      <button
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 px-3 flex items-center text-text-muted hover:text-text-primary transition-colors"
        onClick={() => setVisible((v) => !v)}
        type="button"
      >
        <Icon className="text-[20px]" name={visible ? "visibility_off" : "visibility"} />
      </button>
    </div>
  );
}
