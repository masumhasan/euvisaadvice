import { Cover } from "@/components/courses/Cover";
import { Icon } from "@/components/ui/Icon";
import { mediaUrl } from "@/lib/api";
import type { MyEnrollments } from "@/types/academy";
import { EnrolledCourseRow } from "./EnrolledCourseRow";

export function CourseListPanel({ data }: { data: MyEnrollments }) {
  return (
    <div className="flex flex-col gap-space-xl">
      {data.courses.length > 0 && (
        <section className="space-y-space-md">
          <h2 className="font-headline-sm text-headline-sm text-text-primary">My courses</h2>
          {data.courses.map((course) => (
            <EnrolledCourseRow key={course.id} course={course} />
          ))}
        </section>
      )}
      {data.books.length > 0 && (
        <section className="space-y-space-md">
          <h2 className="font-headline-sm text-headline-sm text-text-primary">My books</h2>
          {data.books.map((book) => {
            const href = mediaUrl(book.downloadUrl);
            return (
              <div
                key={book.id}
                className="flex items-center gap-space-md p-space-md bg-surface-level-2 rounded-xl border border-border-neutral"
              >
                <div className="relative w-14 aspect-[3/4] flex-shrink-0 rounded overflow-hidden bg-surface-dim">
                  <Cover alt={book.title} icon="menu_book" sizes="56px" src={book.coverUrl} />
                </div>
                <h3 className="flex-1 min-w-0 font-title-card text-title-card text-text-primary truncate">{book.title}</h3>
                {href ? (
                  <a
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary hover:bg-gold-hover text-on-primary font-label-interactive text-label-interactive transition-colors"
                    href={href}
                  >
                    <Icon className="text-[18px]" name="download" />
                    <span>Download PDF</span>
                  </a>
                ) : (
                  <span className="text-xs text-text-muted font-label-code">PDF not available yet</span>
                )}
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
