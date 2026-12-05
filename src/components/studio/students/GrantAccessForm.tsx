"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { admin, useAdmin } from "@/lib/studio";
import type { AdminBook, AdminCourseRow, ItemKind, Paged } from "@/types/academy";
import { InlineError } from "../common/AsyncState";
import { Panel } from "../common/PageHeader";
import { useAction } from "../common/useAction";
import { Field, INPUT_CLASS } from "../forms/Field";

/** Comp access without a payment: POST /admin/enrollments. Drafts are included so access can be tested before launch. */
export function GrantAccessForm({ onGranted }: { onGranted: () => void }) {
  const courses = useAdmin<Paged<AdminCourseRow>>("/courses?limit=100");
  const books = useAdmin<Paged<AdminBook>>("/books?limit=100");
  const [email, setEmail] = useState("");
  const [item, setItem] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const { run, busy, error, setError } = useAction();

  async function grant(e: React.FormEvent) {
    e.preventDefault();
    const [kind, itemId] = item.split(":") as [ItemKind, string];
    if (!email.trim() || !itemId) return setError("Enter the student's email and choose a course or book.");
    const ok = await run(() => admin("/enrollments", { method: "POST", body: { email: email.trim(), kind, itemId } }));
    if (ok) {
      setDone(`Access granted to ${email.trim()}.`);
      setEmail("");
      onGranted();
    } else setDone(null);
  }

  const loadError = courses.error ?? books.error;
  return (
    <Panel>
      <form className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-space-md items-end" onSubmit={(e) => void grant(e)}>
        <Field htmlFor="grant-email" label="Grant access: student email">
          <input className={INPUT_CLASS} id="grant-email" onChange={(e) => setEmail(e.target.value)} placeholder="student@example.com" type="email" value={email} />
        </Field>
        <Field htmlFor="grant-item" label="Course or book">
          <select className={INPUT_CLASS} id="grant-item" onChange={(e) => setItem(e.target.value)} value={item}>
            <option value="">Choose…</option>
            <optgroup label="Courses">
              {courses.data?.items.map((c) => <option key={c.id} value={`course:${c.id}`}>{c.title}{c.status === "draft" ? " (draft)" : ""}</option>)}
            </optgroup>
            <optgroup label="Books">
              {books.data?.items.map((b) => <option key={b._id} value={`book:${b._id}`}>{b.title}{b.status === "draft" ? " (draft)" : ""}</option>)}
            </optgroup>
          </select>
        </Field>
        <Button disabled={busy} type="submit">{busy ? "Granting…" : "Grant access"}</Button>
      </form>
      <div className="mt-space-sm space-y-space-xs">
        <InlineError message={error ?? loadError?.message ?? null} />
        {done && <p className="font-body-muted text-body-muted text-status-success" role="status">{done}</p>}
      </div>
    </Panel>
  );
}
