"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ApiError } from "@/lib/api";
import { admin, useAdmin } from "@/lib/studio";
import type { AdminCourseDetail } from "@/types/academy";
import { EmptyState, ErrorState, InlineError, Loading } from "../common/AsyncState";
import { ConfirmDialog } from "../common/ConfirmDialog";
import { Page } from "../common/PageHeader";
import { useAction } from "../common/useAction";
import { INPUT_CLASS } from "../forms/Field";
import { CurriculumHeader } from "./CurriculumHeader";
import { ModuleCard } from "./ModuleCard";
import type { CurriculumOps } from "./types";

type DeleteTarget = Parameters<CurriculumOps["askDelete"]>[0];

export function CurriculumBuilder({ courseId }: { courseId: string }) {
  const { data, error, reload } = useAdmin<AdminCourseDetail>(`/courses/${courseId}`);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [moduleTitle, setModuleTitle] = useState("");
  const [target, setTarget] = useState<DeleteTarget | null>(null);
  const act = useAction();
  const del = useAction();
  // Set once the backend says students are enrolled: the next click confirms the erase.
  const [force, setForce] = useState(false);

  if (!data) return <Page>{error ? <ErrorState error={error} onRetry={reload} /> : <Loading label="Loading curriculum…" />}</Page>;
  const { course, modules } = data;

  const mutate: CurriculumOps["mutate"] = async (fn) => {
    const ok = (await act.run(async () => { await fn(); return true; })) === true;
    if (ok) reload();
    return ok;
  };
  const ops: CurriculumOps = {
    mutate,
    busy: act.busy,
    editingId,
    setEditingId,
    askDelete: (t) => { del.setError(null); setForce(false); setTarget(t); },
  };

  async function addModule(e: React.FormEvent) {
    e.preventDefault();
    const title = moduleTitle.trim();
    if (title && (await mutate(() => admin(`/courses/${courseId}/modules`, { method: "POST", body: { title } })))) setModuleTitle("");
  }

  async function confirmDelete() {
    if (!target) return;
    const path = target.kind === "module" ? `/modules/${target.id}` : `/lessons/${target.id}`;
    const removed = await del.run(async () => {
      try {
        return await admin(`${path}${force ? "?confirm=1" : ""}`, { method: "DELETE" });
      } catch (err) {
        // Students are enrolled: show the backend's warning and ask again before erasing their progress.
        if (err instanceof ApiError && err.code === "HAS_STUDENTS") setForce(true);
        throw err;
      }
    });
    if (removed !== undefined) {
      setTarget(null);
      setEditingId(null);
      reload();
    }
  }

  // The backend refuses to publish without lessons or a price of at least 0.50 (422) and says why.
  const togglePublish = () => void mutate(() => admin(`/courses/${courseId}`, { method: "PATCH", body: { status: course.status === "published" ? "draft" : "published" } }));
  const moduleIds = modules.map((m) => m._id);

  return (
    <Page>
      <CurriculumHeader busy={act.busy} course={course} onTogglePublish={togglePublish} />
      <InlineError message={act.error ?? error?.message ?? null} />
      {modules.length === 0 && <EmptyState icon="layers" text="Create a module, then add lessons to it." title="No modules yet" />}
      <div className="space-y-space-md">
        {modules.map((m, i) => (
          <ModuleCard
            key={m._id}
            index={i}
            module={m}
            moduleIds={moduleIds}
            onReorderModules={(ids) => void mutate(() => admin(`/courses/${courseId}/modules/reorder`, { method: "POST", body: { ids } }))}
            ops={ops}
          />
        ))}
      </div>
      <form className="flex flex-col sm:flex-row gap-space-xs bg-surface-level-1 rounded-xl p-space-md" onSubmit={(e) => void addModule(e)}>
        <input aria-label="New module title" className={INPUT_CLASS} maxLength={200} onChange={(e) => setModuleTitle(e.target.value)} placeholder="New module title" value={moduleTitle} />
        <Button className="shrink-0" disabled={act.busy || !moduleTitle.trim()} type="submit">Add module</Button>
      </form>
      {target && (
        <ConfirmDialog
          busy={del.busy}
          confirmLabel={force ? "Delete anyway" : "Delete"}
          error={del.error}
          message={target.kind === "module" ? `Delete "${target.title}" and every lesson in it?` : `Delete the lesson "${target.title}"?`}
          onCancel={() => setTarget(null)}
          onConfirm={() => void confirmDelete()}
          title={`Delete ${target.kind}`}
        />
      )}
    </Page>
  );
}
