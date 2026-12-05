import { Icon } from "@/components/ui/Icon";
import type { MyEnrollments } from "@/types/academy";

export function StatCards({ data }: { data: MyEnrollments }) {
  const { courses, books } = data;
  const completed = courses.reduce((sum, c) => sum + c.completedCount, 0);
  const avg = courses.length ? Math.round(courses.reduce((sum, c) => sum + c.progressPct, 0) / courses.length) : 0;
  const stats = [
    { label: "Courses owned", value: String(courses.length), icon: "school" },
    { label: "Lessons completed", value: String(completed), icon: "task_alt" },
    { label: "Average progress", value: `${avg}%`, icon: "trending_up" },
    { label: "Books owned", value: String(books.length), icon: "menu_book" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md mb-space-xl">
      {stats.map((stat) => (
        <div key={stat.label} className="bg-surface-level-2 p-space-lg rounded-xl shadow-md">
          <div className="flex items-center justify-between mb-space-sm">
            <span className="font-label-caps text-label-caps text-text-secondary uppercase">{stat.label}</span>
            <span className="w-8 h-8 rounded-lg bg-surface-level-1 flex items-center justify-center text-primary">
              <Icon className="text-[18px]" name={stat.icon} />
            </span>
          </div>
          <span className="font-headline-lg text-headline-lg text-text-primary tracking-tight font-bold">
            {stat.value}
          </span>
        </div>
      ))}
    </div>
  );
}
