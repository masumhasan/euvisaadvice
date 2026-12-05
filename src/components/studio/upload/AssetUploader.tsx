"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import type { Asset, AssetKind } from "@/types/academy";
import { InlineError } from "../common/AsyncState";
import { checkFile, UPLOAD_LIMITS, uploadWithProgress } from "./uploadWithProgress";

interface Props {
  kind: AssetKind;
  onUploaded: (asset: Asset) => void;
  label?: string;
}

/** File picker + progress bar. Used by the media library, covers, book PDFs and lesson videos. */
export function AssetUploader({ kind, onUploaded, label }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const rule = UPLOAD_LIMITS[kind];

  async function pick(file: File | undefined) {
    if (!file) return;
    const problem = checkFile(kind, file);
    if (problem) return setError(problem);
    setError(null);
    setProgress(0);
    try {
      onUploaded(await uploadWithProgress(kind, file, setProgress));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="space-y-space-xs">
      <input accept={rule.exts.join(",")} aria-label={label ?? `Upload ${kind}`} className="sr-only" onChange={(e) => void pick(e.target.files?.[0])} ref={input} type="file" />
      <div className="flex items-center gap-space-sm flex-wrap">
        <Button disabled={progress !== null} onClick={() => input.current?.click()} size="sm" variant="secondary">
          <Icon className="text-[18px]" name="upload" />
          {progress !== null ? `Uploading ${progress}%` : (label ?? `Upload ${kind}`)}
        </Button>
        <span className="font-label-code text-label-code text-text-muted">{rule.label}</span>
      </div>
      {progress !== null && (
        <div aria-valuemax={100} aria-valuemin={0} aria-valuenow={progress} className="h-2 bg-surface-level-1 rounded-full overflow-hidden" role="progressbar">
          <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}
      <InlineError message={error} />
    </div>
  );
}
