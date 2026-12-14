"use client";

import { Icon } from "@/components/ui/Icon";
import { formatBytes, useAdmin } from "@/lib/studio";
import type { Asset, Paged } from "@/types/academy";
import { ErrorState, Loading } from "../common/AsyncState";
import { INPUT_CLASS } from "../forms/Field";
import { AssetUploader } from "../upload/AssetUploader";

export interface Download {
  title: string;
  assetId: string;
}

/** Files learners can save from a lesson: a title plus a PDF picked from the library or uploaded right here. */
export function DownloadsEditor({ items, onChange }: { items: Download[]; onChange: (items: Download[]) => void }) {
  const { data, error, reload } = useAdmin<Paged<Asset>>("/uploads?kind=pdf&limit=100");
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <Loading label="Loading PDF files…" />;

  const set = (i: number, patch: Partial<Download>) => onChange(items.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  return (
    <div className="space-y-space-sm">
      {items.map((d, i) => (
        <div key={i} className="flex items-start gap-space-xs bg-surface-level-1/60 rounded-lg p-space-sm">
          <div className="flex-1 space-y-space-xs">
            <input aria-label="Download title" className={INPUT_CLASS} maxLength={200} onChange={(e) => set(i, { title: e.target.value })} placeholder="Title shown to learners" value={d.title} />
            <select aria-label="PDF file" className={INPUT_CLASS} onChange={(e) => set(i, { assetId: e.target.value })} value={d.assetId}>
              {!data.items.some((a) => a.id === d.assetId) && <option value={d.assetId}>Current file</option>}
              {data.items.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.originalName} ({formatBytes(a.size)})
                </option>
              ))}
            </select>
          </div>
          <button aria-label="Remove download" className="p-1.5 text-text-muted hover:text-status-danger shrink-0" onClick={() => onChange(items.filter((_, j) => j !== i))} type="button">
            <Icon className="text-[18px]" name="delete" />
          </button>
        </div>
      ))}
      <AssetUploader
        kind="pdf"
        label="Upload PDF"
        onUploaded={(a) => {
          reload();
          onChange([...items, { title: a.originalName.replace(/\.pdf$/i, ""), assetId: a.id }]);
        }}
      />
    </div>
  );
}
