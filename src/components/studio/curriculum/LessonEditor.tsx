"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { admin } from "@/lib/studio";
import type { AdminLesson } from "@/types/academy";
import { Field, INPUT_CLASS, Toggle } from "../forms/Field";
import { PairListEditor, StringListEditor } from "../forms/ListEditors";
import { AssetUploader } from "../upload/AssetUploader";
import { DownloadsEditor, type Download } from "./DownloadsEditor";
import { LessonVideoPicker } from "./LessonVideoPicker";
import { MarkdownPreview } from "./MarkdownPreview";
import { QuizEditor } from "./QuizEditor";
import type { CurriculumOps } from "./types";

/** Inline editor for one lesson: details, Markdown body with live preview, video file, or quiz. */
export function LessonEditor({ lesson, ops }: { lesson: AdminLesson; ops: CurriculumOps }) {
  const [title, setTitle] = useState(lesson.title);
  const [freePreview, setFreePreview] = useState(lesson.freePreview);
  const [minutes, setMinutes] = useState(lesson.durationSec ? String(Math.round(lesson.durationSec / 60)) : "");
  const [body, setBody] = useState(lesson.body ?? "");
  const [assetId, setAssetId] = useState<string | null>(lesson.assetId ?? null);
  const [audioAssetId, setAudioAssetId] = useState<string | null>(lesson.audioAssetId ?? null);
  const [hook, setHook] = useState(lesson.hook ?? "");
  const [points, setPoints] = useState<string[]>(lesson.points ?? []);
  const [mistake, setMistake] = useState(lesson.mistake ?? "");
  const [checklist, setChecklist] = useState<string[]>(lesson.checklist ?? []);
  const [sources, setSources] = useState<{ title: string; url: string }[]>(lesson.sources ?? []);
  const [downloads, setDownloads] = useState<Download[]>(lesson.downloads ?? []);
  const [invalid, setInvalid] = useState<string | null>(null);

  async function save() {
    const mins = minutes.trim() === "" ? 0 : Number(minutes);
    if (!title.trim()) return setInvalid("Title is required.");
    if (!Number.isFinite(mins) || mins < 0 || mins > 1440) return setInvalid("Duration must be between 0 and 1440 minutes.");
    const badSource = sources.find((s) => s.title.trim() && !/^https?:\/\//i.test(s.url.trim()));
    if (badSource) return setInvalid(`The link for "${badSource.title}" must start with http:// or https://.`);
    setInvalid(null);
    const clean = (list: string[]) => list.map((s) => s.trim()).filter(Boolean);
    const patch = {
      title: title.trim(),
      freePreview,
      durationSec: Math.round(mins * 60),
      ...(lesson.kind === "quiz"
        ? {}
        : {
            body,
            hook: hook.trim(),
            points: clean(points),
            mistake: mistake.trim(),
            checklist: clean(checklist),
            sources: sources.filter((s) => s.title.trim() && s.url.trim()).map((s) => ({ title: s.title.trim(), url: s.url.trim() })),
            downloads: downloads.filter((d) => d.assetId).map((d) => ({ title: d.title.trim() || "Download", assetId: d.assetId })),
          }),
      ...(lesson.kind === "video" ? { assetId } : {}),
      ...(lesson.kind === "article" || lesson.kind === "assignment" ? { audioAssetId } : {}),
    };
    if (await ops.mutate(() => admin(`/lessons/${lesson._id}`, { method: "PATCH", body: patch }))) ops.setEditingId(null);
  }

  return (
    <div className="bg-surface-level-2 border border-gold-hairline rounded-lg p-space-md space-y-space-md">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md items-end">
        <div className="md:col-span-2">
          <Field htmlFor={`lt-${lesson._id}`} label="Lesson title" required>
            <input className={INPUT_CLASS} id={`lt-${lesson._id}`} maxLength={200} onChange={(e) => setTitle(e.target.value)} value={title} />
          </Field>
        </div>
        <Field htmlFor={`ld-${lesson._id}`} label="Duration (minutes)">
          <input className={INPUT_CLASS} id={`ld-${lesson._id}`} inputMode="numeric" onChange={(e) => setMinutes(e.target.value)} value={minutes} />
        </Field>
      </div>
      <label className="flex items-center gap-space-sm font-label-interactive text-label-interactive text-text-primary">
        <Toggle checked={freePreview} label="Free preview" onChange={setFreePreview} />
        Free preview (anyone can open this lesson)
      </label>
      {lesson.kind === "video" && (
        <Field hint="Audio narration is only available on Article lessons. A lesson's type cannot be changed, so add an Article lesson for audio." label="Video file">
          <LessonVideoPicker assetId={assetId} onChange={setAssetId} />
        </Field>
      )}
      {(lesson.kind === "article" || lesson.kind === "assignment") && (
        <Field hint="Shown as “Listen to this lesson”. MP3 only." label="Audio narration">
          <LessonVideoPicker assetId={audioAssetId} kind="audio" onChange={setAudioAssetId} />
        </Field>
      )}
      {lesson.kind !== "quiz" && (
        <div className="space-y-space-md border-t border-border-neutral pt-space-md">
          <h4 className="font-title-card text-title-card text-text-primary">Lesson layout</h4>
          <Field hint="One or two sentences that open the lesson. Markdown: **bold**, *italic*, `code`" htmlFor={`lh-${lesson._id}`} label="Hook">
            <textarea className={INPUT_CLASS} id={`lh-${lesson._id}`} maxLength={2000} onChange={(e) => setHook(e.target.value)} rows={3} value={hook} />
          </Field>
          <Field hint="One bullet each; Markdown supported" label="Key points">
            <StringListEditor addLabel="Add point" items={points} onChange={setPoints} />
          </Field>
          <Field hint="Shown as “The mistake that costs people months”" htmlFor={`lm-${lesson._id}`} label="Common mistake">
            <textarea className={INPUT_CLASS} id={`lm-${lesson._id}`} maxLength={2000} onChange={(e) => setMistake(e.target.value)} rows={3} value={mistake} />
          </Field>
          <Field hint="Learners tick these off: “Do this before you move on”" label="Checklist">
            <StringListEditor addLabel="Add checklist item" items={checklist} onChange={setChecklist} />
          </Field>
          <Field hint="Official references; links must start with http(s)://" label="Sources">
            <PairListEditor addLabel="Add source" items={sources} keys={["title", "url"]} labels={["Source title", "https://…"]} onChange={setSources} />
          </Field>
          <Field hint="PDF files learners can download: templates, checklists, forms (up to 50 MB each)" label="Downloads">
            <DownloadsEditor items={downloads} onChange={setDownloads} />
          </Field>
        </div>
      )}
      {lesson.kind !== "quiz" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-space-md">
          <Field htmlFor={`lb-${lesson._id}`} hint="Markdown supported" label={lesson.kind === "video" ? "Notes" : "Additional content"}>
            <div className="space-y-space-xs">
              <textarea className={`${INPUT_CLASS} font-mono text-sm`} id={`lb-${lesson._id}`} maxLength={60000} onChange={(e) => setBody(e.target.value)} rows={12} value={body} />
              <AssetUploader kind="image" label="Insert image" onUploaded={(a) => setBody((b) => `${b}${b && !b.endsWith("\n") ? "\n\n" : ""}![${a.originalName.replace(/\.[^.]+$/, "").replace(/[[\]]/g, "")}](${a.previewUrl})\n`)} />
            </div>
          </Field>
          <Field label="Preview">
            <div className="bg-surface-level-1 rounded-lg p-space-md min-h-[16rem] max-h-[24rem] overflow-y-auto">
              <MarkdownPreview source={body} />
            </div>
          </Field>
        </div>
      )}
      {invalid && <p className="font-body-muted text-body-muted text-status-danger" role="alert">{invalid}</p>}
      <div className="flex gap-space-xs">
        <Button disabled={ops.busy} onClick={() => void save()}>Save lesson</Button>
        <Button onClick={() => ops.setEditingId(null)} variant="ghost">Close</Button>
      </div>
      {lesson.kind === "quiz" && <QuizEditor lessonId={lesson._id} />}
    </div>
  );
}
