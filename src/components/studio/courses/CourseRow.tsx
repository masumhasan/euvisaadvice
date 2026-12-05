import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import { formatPrice } from "@/lib/format";
import type { AdminCourseRow } from "@/types/academy";
import { StatusBadge } from "../common/StatusBadge";

const ACTION = "inline-flex items-center gap-1 px-space-sm py-1.5 rounded bg-surface-level-1 hover:bg-surface-elevated transition-colors font-label-interactive text-xs text-text-primary disabled:opacity-50";

interface Props {
  course: AdminCourseRow;
  busy: boolean;
  onToggleStatus: () => void;
  onDelete: () => void;
}

export function CourseRow({ course, busy, onToggleStatus, onDelete }: Props) {
  const published = course.status === "published";
  return (
    <tr className="hover:bg-surface-level-2/50 transition-colors align-top">
      <td className="py-space-md px-space-md">
        <Link className="font-title-card text-title-card text-text-primary hover:text-primary" href={ROUTES.studio.curriculum(course.id)}>
          {course.title}
        </Link>
        <div className="font-label-code text-label-code text-text-muted">/{course.slug}</div>
      </td>
      <td className="py-space-md px-space-md">
        <StatusBadge status={course.status} />
      </td>
      <td className="py-space-md px-space-md font-label-code text-label-code text-text-secondary capitalize">{course.format}</td>
      <td className="py-space-md px-space-md font-label-code text-label-code text-text-primary">{formatPrice(course.priceCents, course.currency)}</td>
      <td className="py-space-md px-space-md font-label-code text-label-code text-text-secondary">{course.lessonCount}</td>
      <td className="py-space-md px-space-md font-label-code text-label-code text-text-secondary">{course.studentCount}</td>
      <td className="py-space-md px-space-md">
        <div className="flex flex-wrap gap-space-xs">
          <Link className={ACTION} href={ROUTES.studio.editCourse(course.id)}>
            <Icon className="text-[14px]" name="edit" /> Edit details
          </Link>
          <Link className={ACTION} href={ROUTES.studio.curriculum(course.id)}>
            <Icon className="text-[14px]" name="layers" /> Curriculum
          </Link>
          <Link className={ACTION} href={ROUTES.studio.upload(course.id)}>
            <Icon className="text-[14px]" name="video_library" /> Media
          </Link>
          <button className={ACTION} disabled={busy} onClick={onToggleStatus} type="button">
            <Icon className="text-[14px]" name={published ? "visibility_off" : "publish"} /> {published ? "Unpublish" : "Publish"}
          </button>
          <button className={`${ACTION} text-status-danger`} disabled={busy} onClick={onDelete} type="button">
            <Icon className="text-[14px]" name="delete" /> Delete
          </button>
        </div>
      </td>
    </tr>
  );
}
