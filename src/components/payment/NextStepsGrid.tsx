import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";

const STEPS = [
  { icon: "library_books", title: "My Learning", text: "See everything you own and your progress.", href: ROUTES.myLearning },
  { icon: "travel_explore", title: "Browse more courses", text: "Explore the rest of the catalog.", href: ROUTES.courses },
];

export function NextStepsGrid() {
  return (
    <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-space-md">
      {STEPS.map((step) => (
        <Link
          key={step.title}
          className="bg-surface-level-1 border border-border-neutral hover:border-gold-hairline rounded-xl p-space-lg flex gap-space-md items-start transition-colors"
          href={step.href}
        >
          <Icon className="text-primary text-[28px]" name={step.icon} />
          <div>
            <h3 className="font-title-card text-title-card text-text-primary">{step.title}</h3>
            <p className="font-body-muted text-body-muted text-text-secondary">{step.text}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
