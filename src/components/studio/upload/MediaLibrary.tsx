"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { admin, useAdmin } from "@/lib/studio";
import type { Asset, AssetKind, Paged } from "@/types/academy";
import { EmptyState, ErrorState, Loading } from "../common/AsyncState";
import { ConfirmDialog } from "../common/ConfirmDialog";
import { Page, PageHeader, Panel } from "../common/PageHeader";
import { Pager } from "../common/Pager";
import { useAction } from "../common/useAction";
import { Field, SelectField } from "../forms/Field";
import { AssetRow } from "./AssetRow";
import { AssetUploader } from "./AssetUploader";

const LIMIT = 12;
type Filter = "all" | AssetKind;
const FILTERS: Filter[] = ["all", "video", "audio", "pdf", "image"];
const KINDS: { value: AssetKind; label: string }[] = [
  { value: "video", label: "Video" },
  { value: "audio", label: "Audio" },
  { value: "pdf", label: "PDF" },
  { value: "image", label: "Image" },
];

/** Library of every uploaded file (assets are shared across courses and books). */
export function MediaLibrary({ backHref, backLabel }: { backHref: string; backLabel: string }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const [uploadKind, setUploadKind] = useState<AssetKind>("video");
  const [deleting, setDeleting] = useState<Asset | null>(null);
  const del = useAction();
  const query = `/uploads?page=${page}&limit=${LIMIT}${filter === "all" ? "" : `&kind=${filter}`}`;
  const { data, error, loading, reload } = useAdmin<Paged<Asset>>(query);

  async function confirmDelete() {
    if (!deleting) return;
    // 409 "in use" comes back from the backend with the reason.
    if ((await del.run(() => admin(`/uploads/${deleting.id}`, { method: "DELETE" }))) !== undefined) {
      setDeleting(null);
      reload();
    }
  }

  return (
    <Page>
      <PageHeader
        actions={<Button href={backHref} variant="secondary">{backLabel}</Button>}
        eyebrow="Academy Studio"
        text="Videos, audio narrations, PDFs and images you upload here can be attached to lessons, covers and books."
        title="Media library"
      />
      <Panel className="space-y-space-sm">
        <div className="flex items-end gap-space-md flex-wrap">
          <div className="w-40">
            <Field htmlFor="upload-kind" label="Upload type">
              <SelectField id="upload-kind" onChange={setUploadKind} options={KINDS} value={uploadKind} />
            </Field>
          </div>
          <AssetUploader key={uploadKind} kind={uploadKind} onUploaded={() => { setPage(1); reload(); }} />
        </div>
      </Panel>
      <div className="flex gap-space-xs">
        {FILTERS.map((f) => (
          <Button key={f} className="capitalize" onClick={() => { setFilter(f); setPage(1); }} size="sm" variant={filter === f ? "primary" : "secondary"}>
            {f}
          </Button>
        ))}
      </div>
      <div className="bg-surface-level-1 rounded-xl shadow-md overflow-hidden">
        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data || loading ? (
          <Loading label="Loading files…" />
        ) : data.items.length === 0 ? (
          <EmptyState icon="video_library" text="Upload a video, audio, PDF or image to get started." title="No files yet" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="font-label-caps text-label-caps text-text-muted uppercase tracking-wider border-b border-border-neutral">
                  {["Preview", "File", "Kind", "Size", "Status", "Uploaded", ""].map((h, i) => (
                    <th key={i} className="py-space-sm px-space-md">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-neutral/50">
                {data.items.map((a) => (
                  <AssetRow key={a.id} asset={a} onDelete={() => { del.setError(null); setDeleting(a); }} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {data && <Pager limit={LIMIT} onPage={setPage} page={page} total={data.total} />}
      {deleting && (
        <ConfirmDialog
          busy={del.busy}
          error={del.error}
          message={`Delete "${deleting.originalName}"? Files that a lesson, cover or book still uses cannot be deleted.`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => void confirmDelete()}
          title="Delete file"
        />
      )}
    </Page>
  );
}
