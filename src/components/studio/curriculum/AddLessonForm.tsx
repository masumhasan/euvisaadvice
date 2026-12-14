"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { admin } from "@/lib/studio";
import type { AdminLesson, LessonKind } from "@/types/academy";
import { INPUT_CLASS, SelectField } from "../forms/Field";
import type { CurriculumOps } from "./types";

const KINDS: { value: LessonKind; label: string }[] = [
  { value: "article", label: "Article (text + audio)" },
  { value: "video", label: "Video" },
  { value: "quiz", label: "Quiz / module check" },
  { value: "assignment", label: "Assignment" },
];

export function AddLessonForm({ moduleId, ops }: { moduleId: string; ops: CurriculumOps }) {
  const [kind, setKind] = useState<LessonKind>("article");
  const [title, setTitle] = useState("");

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const name = title.trim();
    if (!name) return;
    let createdId: string | null = null;
    const ok = await ops.mutate(async () => {
      const res = await admin<{ lesson: AdminLesson }>(`/modules/${moduleId}/lessons`, { method: "POST", body: { kind, title: name } });
      createdId = res.lesson._id;
    });
    if (ok) {
      setTitle("");
      ops.setEditingId(createdId); // open the new lesson so its content can be filled in
    }
  }

  return (
    <form className="flex flex-col sm:flex-row gap-space-xs pt-space-xs" onSubmit={(e) => void add(e)}>
      <div className="sm:w-56">
        <SelectField id={`kind-${moduleId}`} onChange={setKind} options={KINDS} value={kind} />
      </div>
      <input aria-label="New lesson title" className={INPUT_CLASS} maxLength={200} onChange={(e) => setTitle(e.target.value)} placeholder="New lesson title" value={title} />
      <Button className="shrink-0" disabled={ops.busy || !title.trim()} type="submit" variant="secondary">
        Add lesson
      </Button>
    </form>
  );
}
