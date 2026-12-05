import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import type { Dashboard } from "@/types/academy";
import { EmptyState } from "../common/AsyncState";

export function TopCourses({ data }: { data: Dashboard }) {
  const max = Math.max(1, ...data.topCourses.map((c) => c.students));
  return (
    <div className="lg:col-span-5 bg-surface-level-2 p-space-lg rounded-xl border border-gold-hairline">
      <h2 className="font-title-card text-title-card text-text-primary">Top courses</h2>
      <p className="font-body-muted text-body-muted text-text-muted pb-space-sm border-b border-border-neutral">By active students</p>
      {data.topCourses.length === 0 ? (
        <EmptyState icon="school" title="No enrolments yet" text="Courses with students will rank here." />
      ) : (
        <ul className="divide-y divide-border-neutral/70">
          {data.topCourses.map((course) => (
            <li key={course.id} className="py-space-sm space-y-2">
              <div className="flex items-start justify-between gap-2">
                <Link className="font-label-interactive text-label-interactive text-text-primary hover:text-primary leading-snug" href={ROUTES.studio.curriculum(course.id)}>
                  {course.title}
                </Link>
                <span className="text-primary font-label-code text-label-code whitespace-nowrap font-bold">{course.students}</span>
              </div>
              <div className="h-1.5 bg-surface-level-1 rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: `${(course.students / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
