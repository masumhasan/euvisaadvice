import { Icon } from "@/components/ui/Icon";
import type { AdminCourseRow } from "@/types/academy";

/** Counts derived from the loaded course list. */
export function CourseStatCards({ courses }: { courses: AdminCourseRow[] }) {
  const stats = [
    { label: "Courses", icon: "auto_stories", value: courses.length },
    { label: "Published", icon: "check_circle", value: courses.filter((c) => c.status === "published").length },
    { label: "Drafts", icon: "edit_note", value: courses.filter((c) => c.status === "draft").length },
    { label: "Enrolments", icon: "group", value: courses.reduce((sum, c) => sum + c.studentCount, 0) },
  ];
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-space-md">
      {stats.map((s) => (
        <div key={s.label} className="bg-surface-level-2 p-space-md rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <span className="font-label-caps text-label-caps text-text-secondary uppercase tracking-wider">{s.label}</span>
            <Icon className="text-primary text-[20px]" name={s.icon} />
          </div>
          <div className="mt-space-sm font-headline-md text-headline-md text-text-primary font-bold">{s.value}</div>
        </div>
      ))}
    </div>
  );
}
