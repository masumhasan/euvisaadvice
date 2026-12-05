import { Cover } from "@/components/courses/Cover";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import type { MyEnrollments, OrderView } from "@/types/academy";

interface Props {
  order: OrderView;
  /** Library used to map purchased items to slugs and covers; null while it loads. */
  library: MyEnrollments | null;
}

export function EnrolledCourseCard({ order, library }: Props) {
  return (
    <section className="lg:col-span-7 bg-surface-level-1 border border-gold-hairline rounded-xl p-space-lg space-y-space-md">
      <h2 className="font-title-card text-title-card text-text-primary border-b border-border-neutral pb-space-sm">
        Your purchase
      </h2>
      {order.items.map((item) => {
        const course = item.kind === "course" ? library?.courses.find((c) => c.id === item.itemId) : undefined;
        const book = item.kind === "book" ? library?.books.find((b) => b.id === item.itemId) : undefined;
        const cover = (course ?? book)?.coverUrl ?? null;
        const href = course ? ROUTES.courseOverview(course.slug) : ROUTES.myLearning;
        const label = course ? "Start learning" : "Open My Learning";
        return (
          <div key={`${item.kind}-${item.itemId}`} className="flex items-center gap-space-md">
            <div className="relative w-28 aspect-video flex-shrink-0 rounded-lg overflow-hidden bg-surface-dim">
              <Cover alt={item.title} icon={item.kind === "book" ? "menu_book" : "school"} sizes="112px" src={cover} />
            </div>
            <div className="flex-1 min-w-0 space-y-2">
              <p className="font-title-card text-text-primary">{item.title}</p>
              <Button href={href} size="sm">
                <Icon className="text-[16px]" name={course ? "play_arrow" : "library_books"} />
                <span>{label}</span>
              </Button>
            </div>
          </div>
        );
      })}
    </section>
  );
}
