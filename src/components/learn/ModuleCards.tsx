import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import type { LearnModule } from "@/types/academy";

function ModuleCard({ module, slug }: { module: LearnModule; slug: string }) {
  const total = module.lessons.length; // lessons plus the module check: what "done" counts
  const done = module.lessons.filter((l) => l.completed).length;
  const minutes = module.minutes;
  const next = module.lessons.find((l) => !l.completed) ?? module.lessons[0];

  return (
    <div className="bg-surface-level-2 p-space-lg rounded-xl shadow-md relative overflow-hidden group">
      <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${done === total && total > 0 ? "bg-status-success" : "bg-primary"}`} />
      <div className="flex items-start justify-between mb-space-xs">
        <span className="font-label-code text-primary font-bold text-headline-sm">{module.number}</span>
        {total > 0 && (
          <span className="px-2 py-0.5 rounded text-[0.6875rem] font-label-code bg-primary/10 text-primary">
            {done}/{total} done
          </span>
        )}
      </div>
      <h4 className="font-title-card text-title-card text-text-primary mb-1 group-hover:text-primary transition-colors">
        {module.title}
      </h4>
      <p className="font-label-code text-[0.75rem] text-text-muted mb-space-md">
        {module.lessonCount} {module.lessonCount === 1 ? "LESSON" : "LESSONS"}
        {minutes > 0 && ` • ${minutes} MIN`}
      </p>
      {module.promise && <p className="font-body-muted text-body-muted text-text-secondary mb-space-md">{module.promise}</p>}
      {next && (
        <Link
          className="inline-flex items-center gap-1 font-label-interactive text-label-interactive text-primary hover:underline"
          href={ROUTES.lesson(slug, next.id)}
        >
          <span>{done === 0 ? "Start module" : done === total ? "Revisit module" : "Continue module"}</span>
          <Icon className="text-[16px]" name="arrow_forward" />
        </Link>
      )}
    </div>
  );
}

export function ModuleCards({ modules, slug }: { modules: LearnModule[]; slug: string }) {
  if (modules.length === 0) {
    return <p className="font-body-muted text-body-muted text-text-secondary">This course has no lessons yet.</p>;
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
      {modules.map((module) => (
        <ModuleCard key={module.id} module={module} slug={slug} />
      ))}
    </div>
  );
}
