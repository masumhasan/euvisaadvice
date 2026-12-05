import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import type { AdminCourse } from "@/types/academy";
import { StatusBadge } from "../common/StatusBadge";

interface Props {
  course: AdminCourse;
  busy: boolean;
  onTogglePublish: () => void;
}

export function CurriculumHeader({ course, busy, onTogglePublish }: Props) {
  const published = course.status === "published";
  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md bg-surface-level-1 p-space-lg rounded-xl shadow-md">
      <div className="space-y-1 min-w-0">
        <span className="font-label-caps text-label-caps text-primary uppercase tracking-widest">Curriculum builder</span>
        <h1 className="font-headline-md text-headline-md text-text-primary tracking-tight break-words">{course.title}</h1>
        <StatusBadge status={course.status} />
      </div>
      <div className="flex items-center gap-space-xs flex-wrap">
        <Button href={ROUTES.studio.editCourse(course._id)} variant="secondary">Edit details</Button>
        <Button href={ROUTES.studio.upload(course._id)} variant="secondary">Media library</Button>
        <Button href={ROUTES.course(course.slug)} variant="secondary">Student view</Button>
        <Button disabled={busy} onClick={onTogglePublish}>{published ? "Unpublish" : "Publish"}</Button>
      </div>
    </div>
  );
}
