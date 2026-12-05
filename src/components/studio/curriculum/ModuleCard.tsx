"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { admin } from "@/lib/studio";
import type { AdminModule } from "@/types/academy";
import { IconButton } from "../common/IconButton";
import { INPUT_CLASS, Toggle } from "../forms/Field";
import { AddLessonForm } from "./AddLessonForm";
import { LessonEditor } from "./LessonEditor";
import { LessonRow } from "./LessonRow";
import { movedIds, type CurriculumOps } from "./types";

interface Props {
  module: AdminModule;
  index: number;
  moduleIds: string[];
  ops: CurriculumOps;
  onReorderModules: (ids: string[]) => void;
}

export function ModuleCard({ module, index, moduleIds, ops, onReorderModules }: Props) {
  const [renaming, setRenaming] = useState(false);
  const [title, setTitle] = useState(module.title);
  const [number, setNumber] = useState(module.number ?? "");
  const [promise, setPromise] = useState(module.promise ?? "");
  const lessonIds = module.lessons.map((l) => l._id);

  async function rename() {
    const next = title.trim();
    if (!next) return;
    if (await ops.mutate(() => admin(`/modules/${module._id}`, { method: "PATCH", body: { title: next, number: number.trim(), promise: promise.trim() } }))) setRenaming(false);
  }

  const moveLesson = (i: number, dir: -1 | 1) => {
    const ids = movedIds(lessonIds, i, dir);
    if (ids) void ops.mutate(() => admin(`/modules/${module._id}/lessons/reorder`, { method: "POST", body: { ids } }));
  };

  return (
    <section className="bg-surface-level-1 rounded-xl p-space-md shadow-md relative overflow-hidden space-y-space-sm">
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
      <div className="flex items-center justify-between gap-space-sm flex-wrap pl-space-xs">
        {renaming ? (
          <form className="flex flex-wrap gap-space-xs flex-1 min-w-[220px]" onSubmit={(e) => { e.preventDefault(); void rename(); }}>
            <input aria-label="Module number" className={`${INPUT_CLASS} !w-24`} maxLength={10} onChange={(e) => setNumber(e.target.value)} placeholder="00" value={number} />
            <input aria-label="Module title" autoFocus className={`${INPUT_CLASS} flex-1 min-w-[12rem]`} onChange={(e) => setTitle(e.target.value)} placeholder="Title" value={title} />
            <input aria-label="Module promise" className={`${INPUT_CLASS} w-full`} maxLength={500} onChange={(e) => setPromise(e.target.value)} placeholder="Promise: one sentence on what the learner can do after this module" value={promise} />
            <Button disabled={ops.busy} size="sm" type="submit">Save</Button>
            <Button onClick={() => { setTitle(module.title); setNumber(module.number ?? ""); setPromise(module.promise ?? ""); setRenaming(false); }} size="sm" variant="ghost">Cancel</Button>
          </form>
        ) : (
          <h3 className="font-title-card text-title-card text-text-primary font-semibold min-w-0 break-words">
            <span className="font-label-code text-label-code text-primary mr-2">Module {module.number || String(index + 1).padStart(2, "0")}</span>
            {module.title}
          </h3>
        )}
        <div className="flex items-center gap-1">
          <label className="flex items-center gap-1.5 font-label-code text-label-code text-text-secondary mr-space-xs">
            <Toggle checked={module.freePreview} disabled={ops.busy} label="Free preview module" onChange={(v) => void ops.mutate(() => admin(`/modules/${module._id}`, { method: "PATCH", body: { freePreview: v } }))} size="sm" />
            Free preview
          </label>
          <IconButton disabled={ops.busy} icon="edit" label="Edit module" onClick={() => { setTitle(module.title); setRenaming(true); }} />
          <IconButton disabled={ops.busy || index === 0} icon="arrow_upward" label="Move module up" onClick={() => { const ids = movedIds(moduleIds, index, -1); if (ids) onReorderModules(ids); }} />
          <IconButton disabled={ops.busy || index === moduleIds.length - 1} icon="arrow_downward" label="Move module down" onClick={() => { const ids = movedIds(moduleIds, index, 1); if (ids) onReorderModules(ids); }} />
          <IconButton danger disabled={ops.busy} icon="delete" label="Delete module" onClick={() => ops.askDelete({ kind: "module", id: module._id, title: module.title })} />
        </div>
      </div>
      <div className="space-y-space-xs pl-space-xs">
        {module.lessons.length === 0 && <p className="font-body-muted text-body-muted text-text-muted">No lessons yet.</p>}
        {module.lessons.map((lesson, i) => (
          <div key={lesson._id} className="space-y-space-xs">
            <LessonRow first={i === 0} last={i === module.lessons.length - 1} lesson={lesson} onMove={(dir) => moveLesson(i, dir)} ops={ops} />
            {ops.editingId === lesson._id && <LessonEditor lesson={lesson} ops={ops} />}
          </div>
        ))}
        <AddLessonForm moduleId={module._id} ops={ops} />
      </div>
    </section>
  );
}
