"use client";

import { formatBytes, useAdmin } from "@/lib/studio";
import type { Asset, Paged } from "@/types/academy";
import { ErrorState, Loading } from "../common/AsyncState";
import { INPUT_CLASS } from "../forms/Field";
import { AssetUploader } from "../upload/AssetUploader";

interface Props {
  assetId: string | null;
  onChange: (assetId: string | null) => void;
  /** Which kind of file to pick or upload. */
  kind?: "video" | "audio";
}

/** Pick an already uploaded video (or audio narration), or upload one right here. */
export function LessonVideoPicker({ assetId, onChange, kind = "video" }: Props) {
  const { data, error, reload } = useAdmin<Paged<Asset>>(`/uploads?kind=${kind}&limit=100`);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <Loading label={`Loading ${kind} files…`} />;

  return (
    <div className="space-y-space-sm">
      <select aria-label={`${kind} file`} className={INPUT_CLASS} onChange={(e) => onChange(e.target.value || null)} value={assetId ?? ""}>
        <option value="">No {kind} selected</option>
        {assetId && !data.items.some((a) => a.id === assetId) && <option value={assetId}>Current {kind}</option>}
        {data.items.map((a) => (
          <option key={a.id} value={a.id}>
            {a.originalName} ({formatBytes(a.size)})
          </option>
        ))}
      </select>
      <AssetUploader
        kind={kind}
        label={`Upload new ${kind}`}
        onUploaded={(asset) => {
          reload();
          onChange(asset.id);
        }}
      />
    </div>
  );
}
