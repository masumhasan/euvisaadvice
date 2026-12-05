"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { INPUT_CLASS } from "./Field";

interface Props {
  id: string;
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}

/** Type a tag and press Enter or comma; click x to remove. */
export function TagInput({ id, value, onChange, placeholder }: Props) {
  const [draft, setDraft] = useState("");

  function commit() {
    const tag = draft.trim();
    if (tag && !value.includes(tag)) onChange([...value, tag]);
    setDraft("");
  }

  return (
    <div className="space-y-space-xs">
      <input
        className={INPUT_CLASS}
        id={id}
        onBlur={commit}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            commit();
          }
        }}
        placeholder={placeholder}
        value={draft}
      />
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-space-xs">
          {value.map((tag) => (
            <li key={tag} className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-full bg-primary/10 text-primary font-label-code text-label-code">
              {tag}
              <button aria-label={`Remove ${tag}`} className="p-0.5 hover:text-text-primary" onClick={() => onChange(value.filter((t) => t !== tag))} type="button">
                <Icon className="text-[14px]" name="close" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
