"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/format";
import { useAdmin } from "@/lib/studio";
import type { Paged, StudentRow } from "@/types/academy";
import { EmptyState, ErrorState, Loading } from "../common/AsyncState";
import { Pager } from "../common/Pager";
import { INPUT_CLASS } from "../forms/Field";
import { GrantAccessForm } from "./GrantAccessForm";
import { StudentDetail } from "./StudentDetail";

const LIMIT = 20;

export function StudentsTab() {
  const [draft, setDraft] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const { data, error, loading, reload } = useAdmin<Paged<StudentRow>>(`/students?page=${page}&limit=${LIMIT}&q=${encodeURIComponent(q)}`);

  return (
    <div className="space-y-space-lg">
      <GrantAccessForm onGranted={() => { reload(); setVersion((v) => v + 1); }} />
      <form className="flex gap-space-xs max-w-lg" onSubmit={(e) => { e.preventDefault(); setQ(draft.trim()); setPage(1); }}>
        <input aria-label="Search students" className={INPUT_CLASS} onChange={(e) => setDraft(e.target.value)} placeholder="Search by name or email" type="search" value={draft} />
        <Button type="submit" variant="secondary">Search</Button>
      </form>
      {selected && <StudentDetail id={selected} key={`${selected}-${version}`} onClose={() => setSelected(null)} />}
      <div className="bg-surface-level-1 rounded-xl shadow-md overflow-hidden">
        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data || loading ? (
          <Loading label="Loading students…" />
        ) : data.items.length === 0 ? (
          <EmptyState icon="group" text={q ? "No student matches that search." : "Students appear here once they own a course or book."} title="No students" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="font-label-caps text-label-caps text-text-muted uppercase tracking-wider border-b border-border-neutral">
                  {["Student", "Email", "Enrolments", "Last access granted"].map((h) => <th key={h} className="py-space-sm px-space-md">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-neutral/50">
                {data.items.map((s) => (
                  <tr key={s._id} aria-selected={selected === s._id} className="hover:bg-surface-level-2/50 cursor-pointer" onClick={() => setSelected(s._id)}>
                    <td className="py-space-sm px-space-md font-label-interactive text-label-interactive text-text-primary">
                      <button className="text-left hover:text-primary" onClick={() => setSelected(s._id)} type="button">{`${s.firstName} ${s.lastName}`.trim() || "Unnamed"}</button>
                    </td>
                    <td className="py-space-sm px-space-md font-label-code text-label-code text-text-secondary">{s.email}</td>
                    <td className="py-space-sm px-space-md font-label-code text-label-code text-text-secondary">{s.enrollments}</td>
                    <td className="py-space-sm px-space-md font-label-code text-label-code text-text-secondary whitespace-nowrap">{formatDate(s.lastGrantedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {data && <Pager limit={LIMIT} onPage={setPage} page={page} total={data.total} />}
    </div>
  );
}
