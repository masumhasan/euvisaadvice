import { Icon } from "@/components/ui/Icon";
import { formatDuration } from "@/lib/format";
import type { AdminLesson } from "@/types/academy";
import { IconButton } from "../common/IconButton";
import type { CurriculumOps } from "./types";

export const KIND_ICON: Record<AdminLesson["kind"], string> = {
  video: "play_circle",
  article: "article",
  quiz: "quiz",
  assignment: "assignment",
};

interface Props {
  lesson: AdminLesson;
  first: boolean;
  last: boolean;
  onMove: (dir: -1 | 1) => void;
  ops: CurriculumOps;
}

export function LessonRow({ lesson, first, last, onMove, ops }: Props) {
  const open = ops.editingId === lesson._id;
  return (
    <div className="flex items-center justify-between gap-space-sm bg-surface-container-low rounded-lg px-space-sm py-2">
      <div className="flex items-center gap-space-xs min-w-0">
        <Icon className="text-primary text-[20px]" name={KIND_ICON[lesson.kind]} />
        <span className="font-label-interactive text-label-interactive text-text-primary truncate">{lesson.title}</span>
        <span className="font-label-code text-[11px] text-text-muted capitalize hidden sm:inline">{lesson.kind}</span>
        {lesson.freePreview && <span className="px-1.5 py-0.5 rounded bg-status-success-bg text-status-success font-label-code text-[10px] uppercase">Preview</span>}
        {lesson.durationSec > 0 && <span className="font-label-code text-[11px] text-text-muted">{formatDuration(lesson.durationSec)}</span>}
      </div>
      <div className="flex items-center shrink-0">
        <IconButton disabled={ops.busy || first} icon="arrow_upward" label="Move lesson up" onClick={() => onMove(-1)} />
        <IconButton disabled={ops.busy || last} icon="arrow_downward" label="Move lesson down" onClick={() => onMove(1)} />
        <IconButton icon={open ? "expand_less" : "edit"} label={open ? "Close editor" : "Edit lesson"} onClick={() => ops.setEditingId(open ? null : lesson._id)} />
        <IconButton danger disabled={ops.busy} icon="delete" label="Delete lesson" onClick={() => ops.askDelete({ kind: "lesson", id: lesson._id, title: lesson.title })} />
      </div>
    </div>
  );
}
