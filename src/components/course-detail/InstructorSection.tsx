import { Icon } from "@/components/ui/Icon";
import type { CourseLanding } from "@/types/academy";

export function InstructorSection({ instructor }: { instructor: NonNullable<CourseLanding["instructor"]> }) {
  return (
    <section className="p-space-lg rounded-xl bg-surface-level-1 border border-gold-hairline space-y-space-md">
      <div className="flex items-center justify-between border-b border-border-neutral pb-space-sm">
        <span className="font-label-code text-[11px] text-primary uppercase tracking-widest">Instructor</span>
        {instructor.location && <span className="font-label-code text-[11px] text-text-muted">{instructor.location}</span>}
      </div>
      <div className="flex flex-col sm:flex-row gap-space-md items-start">
        <div className="w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-xl bg-surface-level-2 border border-gold-hairline flex items-center justify-center">
          <Icon className="text-primary text-[48px]" name="school" />
        </div>
        <div className="space-y-space-xs flex-1">
          <div>
            <h3 className="font-headline-sm text-headline-sm text-text-primary">{instructor.name}</h3>
            {instructor.title && <p className="font-body-muted text-body-muted text-primary">{instructor.title}</p>}
          </div>
          {instructor.bio && (
            <p className="font-body-default text-body-default text-text-secondary leading-relaxed whitespace-pre-line">
              {instructor.bio}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
