"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/format";
import { admin, useAdmin } from "@/lib/studio";
import type { AdminSubmission, Paged } from "@/types/academy";
import { EmptyState, ErrorState, InlineError, Loading } from "../common/AsyncState";
import { Page, PageHeader, Panel } from "../common/PageHeader";
import { Pager } from "../common/Pager";
import { StatusBadge } from "../common/StatusBadge";
import { useAction } from "../common/useAction";
import { INPUT_CLASS } from "../forms/Field";

const LIMIT = 20;
type Filter = "submitted" | "reviewed" | "all";

function SubmissionCard({ s, onSaved }: { s: AdminSubmission; onSaved: () => void }) {
  const [feedback, setFeedback] = useState(s.feedback ?? "");
  const save = useAction();

  async function submit() {
    if ((await save.run(() => admin(`/submissions/${s.id}`, { method: "PATCH", body: { feedback } }))) !== undefined) onSaved();
  }

  return (
    <Panel className="space-y-space-sm">
      <div className="flex flex-wrap items-start justify-between gap-space-sm">
        <div className="min-w-0">
          <p className="font-label-interactive text-label-interactive text-text-primary">{s.studentName || s.studentEmail || "Unknown student"}</p>
          <p className="font-label-code text-label-code text-text-muted">
            {s.courseTitle} · {s.lessonTitle} · {formatDate(s.updatedAt, true)}
          </p>
        </div>
        <StatusBadge status={s.status === "reviewed" ? "published" : "pending"} />
      </div>
      <p className="font-body-default text-body-default text-text-secondary whitespace-pre-line bg-surface-level-1 rounded-lg p-space-sm">{s.text}</p>
      <textarea aria-label="Feedback for the student" className={`${INPUT_CLASS} min-h-[90px]`} maxLength={5000} onChange={(e) => setFeedback(e.target.value)} placeholder="Write feedback for the student" value={feedback} />
      <InlineError message={save.error} />
      <div className="flex justify-end">
        <Button disabled={save.busy || !feedback.trim()} onClick={() => void submit()} size="sm">
          {save.busy ? "Saving…" : s.status === "reviewed" ? "Update feedback" : "Send feedback"}
        </Button>
      </div>
    </Panel>
  );
}

/** Review queue for assignment lessons: read the answer, write feedback, mark it reviewed. */
export function SubmissionsView() {
  const [filter, setFilter] = useState<Filter>("submitted");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useAdmin<Paged<AdminSubmission>>(`/submissions?page=${page}&limit=${LIMIT}${filter === "all" ? "" : `&status=${filter}`}`);

  return (
    <Page>
      <PageHeader eyebrow="Academy Studio" text="Answers students submitted to assignment lessons." title="Assignments" />
      <div className="flex gap-space-xs">
        {(["submitted", "reviewed", "all"] as const).map((f) => (
          <Button key={f} className="capitalize" onClick={() => { setFilter(f); setPage(1); }} size="sm" variant={filter === f ? "primary" : "secondary"}>
            {f === "submitted" ? "To review" : f}
          </Button>
        ))}
      </div>
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !data || loading ? (
        <Loading label="Loading submissions…" />
      ) : data.items.length === 0 ? (
        <EmptyState icon="assignment_turned_in" text="Nothing waiting here." title="No submissions" />
      ) : (
        <div className="space-y-space-md">
          {data.items.map((s) => (
            <SubmissionCard key={`${s.id}-${s.updatedAt}`} onSaved={reload} s={s} />
          ))}
        </div>
      )}
      {data && <Pager limit={LIMIT} onPage={setPage} page={page} total={data.total} />}
    </Page>
  );
}
