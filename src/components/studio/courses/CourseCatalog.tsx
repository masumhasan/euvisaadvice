"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { admin, useAdmin } from "@/lib/studio";
import type { AdminCourseRow, Paged, PublishStatus } from "@/types/academy";
import { EmptyState, ErrorState, InlineError, Loading } from "../common/AsyncState";
import { ConfirmDialog } from "../common/ConfirmDialog";
import { useAction } from "../common/useAction";
import { INPUT_CLASS } from "../forms/Field";
import { CourseRow } from "./CourseRow";
import { CourseStatCards } from "./CourseStatCards";

type Filter = "all" | PublishStatus;
const FILTERS: Filter[] = ["all", "published", "draft"];

export function CourseCatalog() {
  const { data, error, loading, reload } = useAdmin<Paged<AdminCourseRow>>("/courses?limit=100");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [deleting, setDeleting] = useState<AdminCourseRow | null>(null);
  const toggle = useAction();
  const del = useAction();

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data || loading) return <Loading label="Loading courses…" />;

  const q = query.trim().toLowerCase();
  const rows = data.items.filter((c) => (filter === "all" || c.status === filter) && (!q || c.title.toLowerCase().includes(q) || c.slug.includes(q)));

  async function toggleStatus(course: AdminCourseRow) {
    const status: PublishStatus = course.status === "published" ? "draft" : "published";
    // The backend refuses to publish without lessons or a price of at least 0.50 (422); its message is shown as-is.
    if ((await toggle.run(() => admin(`/courses/${course.id}`, { method: "PATCH", body: { status } }))) !== undefined) reload();
  }

  async function confirmDelete() {
    if (!deleting) return;
    if ((await del.run(() => admin(`/courses/${deleting.id}`, { method: "DELETE" }))) !== undefined) {
      setDeleting(null);
      reload();
    }
  }

  return (
    <div className="space-y-space-lg">
      <CourseStatCards courses={data.items} />
      <div className="bg-surface-level-1 rounded-xl shadow-md overflow-hidden">
        <div className="p-space-md flex flex-col sm:flex-row gap-space-sm sm:items-center justify-between border-b border-border-neutral">
          <input
            aria-label="Search courses"
            className={`${INPUT_CLASS} sm:max-w-xs`}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title or slug"
            type="search"
            value={query}
          />
          <div className="flex gap-space-xs">
            {FILTERS.map((f) => (
              <Button key={f} className="capitalize" onClick={() => setFilter(f)} size="sm" variant={filter === f ? "primary" : "secondary"}>
                {f}
              </Button>
            ))}
          </div>
        </div>
        {toggle.error && (
          <div className="p-space-md pb-0">
            <InlineError message={toggle.error} />
          </div>
        )}
        {rows.length === 0 ? (
          <EmptyState
            action={data.items.length === 0 ? <Button href={ROUTES.studio.newCourse}>Create your first course</Button> : undefined}
            icon="auto_stories"
            text={data.items.length === 0 ? "New courses start as drafts." : "Try another search or filter."}
            title={data.items.length === 0 ? "No courses yet" : "No matching courses"}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="font-label-caps text-label-caps text-text-muted uppercase tracking-wider border-b border-border-neutral">
                  {["Course", "Status", "Format", "Price", "Lessons", "Students", "Actions"].map((h) => (
                    <th key={h} className="py-space-sm px-space-md">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-neutral/50">
                {rows.map((c) => (
                  <CourseRow key={c.id} busy={toggle.busy} course={c} onDelete={() => { del.setError(null); setDeleting(c); }} onToggleStatus={() => void toggleStatus(c)} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {deleting && (
        <ConfirmDialog
          busy={del.busy}
          error={del.error}
          message={`Delete "${deleting.title}" with all its modules and lessons? This cannot be undone.`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => void confirmDelete()}
          title="Delete course"
        />
      )}
    </div>
  );
}
