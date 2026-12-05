"use client";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { INPUT_CLASS } from "./Field";

function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button aria-label={label} className="p-1.5 text-text-muted hover:text-status-danger shrink-0" onClick={onClick} type="button">
      <Icon className="text-[18px]" name="delete" />
    </button>
  );
}

/** Editable list of single-line strings. */
export function StringListEditor({ items, onChange, addLabel, placeholder }: { items: string[]; onChange: (items: string[]) => void; addLabel: string; placeholder?: string }) {
  return (
    <div className="space-y-space-xs">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-space-xs">
          <input aria-label={`${addLabel} ${i + 1}`} className={INPUT_CLASS} onChange={(e) => onChange(items.map((v, j) => (j === i ? e.target.value : v)))} placeholder={placeholder} value={item} />
          <RemoveButton label="Remove" onClick={() => onChange(items.filter((_, j) => j !== i))} />
        </div>
      ))}
      <Button onClick={() => onChange([...items, ""])} size="sm" variant="secondary">
        <Icon className="text-[16px]" name="add" /> {addLabel}
      </Button>
    </div>
  );
}

interface PairProps<K extends string, L extends string> {
  items: Record<K | L, string>[];
  keys: [K, L];
  labels: [string, string];
  onChange: (items: Record<K | L, string>[]) => void;
  addLabel: string;
  /** Render the second field as a multi-line box. */
  multiline?: boolean;
}

/** Editable list of two-field entries (title+text, label+text, question+answer). */
export function PairListEditor<K extends string, L extends string>({ items, keys, labels, onChange, addLabel, multiline }: PairProps<K, L>) {
  const [a, b] = keys;
  const set = (i: number, key: K | L, value: string) => onChange(items.map((it, j) => (j === i ? { ...it, [key]: value } : it)));
  return (
    <div className="space-y-space-sm">
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-space-xs bg-surface-level-1/60 rounded-lg p-space-sm">
          <div className="flex-1 space-y-space-xs">
            <input aria-label={labels[0]} className={INPUT_CLASS} onChange={(e) => set(i, a, e.target.value)} placeholder={labels[0]} value={item[a]} />
            {multiline ? (
              <textarea aria-label={labels[1]} className={INPUT_CLASS} onChange={(e) => set(i, b, e.target.value)} placeholder={labels[1]} rows={3} value={item[b]} />
            ) : (
              <input aria-label={labels[1]} className={INPUT_CLASS} onChange={(e) => set(i, b, e.target.value)} placeholder={labels[1]} value={item[b]} />
            )}
          </div>
          <RemoveButton label="Remove" onClick={() => onChange(items.filter((_, j) => j !== i))} />
        </div>
      ))}
      <Button onClick={() => onChange([...items, { [a]: "", [b]: "" } as Record<K | L, string>])} size="sm" variant="secondary">
        <Icon className="text-[16px]" name="add" /> {addLabel}
      </Button>
    </div>
  );
}
