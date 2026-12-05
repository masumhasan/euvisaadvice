"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";
import { admin, useAdmin } from "@/lib/studio";
import type { AdminBook, Paged } from "@/types/academy";
import { EmptyState, ErrorState, InlineError, Loading } from "../common/AsyncState";
import { ConfirmDialog } from "../common/ConfirmDialog";
import { Page, PageHeader } from "../common/PageHeader";
import { StatusBadge } from "../common/StatusBadge";
import { useAction } from "../common/useAction";
import { BookForm } from "./BookForm";

const ACTION = "px-space-sm py-1.5 rounded bg-surface-level-1 hover:bg-surface-elevated transition-colors font-label-interactive text-xs text-text-primary disabled:opacity-50";

export function BooksView() {
  const { data, error, loading, reload } = useAdmin<Paged<AdminBook>>("/books?limit=100");
  const [editing, setEditing] = useState<AdminBook | "new" | null>(null);
  const [deleting, setDeleting] = useState<AdminBook | null>(null);
  const toggle = useAction();
  const del = useAction();

  if (editing) {
    return (
      <Page>
        <BookForm book={editing === "new" ? undefined : editing} key={editing === "new" ? "new" : editing._id} onDone={() => { setEditing(null); reload(); }} />
      </Page>
    );
  }

  async function toggleStatus(book: AdminBook) {
    const status = book.status === "published" ? "draft" : "published";
    // Publishing without the PDF is refused with a 422 and an explanation.
    if ((await toggle.run(() => admin(`/books/${book._id}`, { method: "PATCH", body: { status } }))) !== undefined) reload();
  }

  async function confirmDelete() {
    if (!deleting) return;
    if ((await del.run(() => admin(`/books/${deleting._id}`, { method: "DELETE" }))) !== undefined) {
      setDeleting(null);
      reload();
    }
  }

  return (
    <Page>
      <PageHeader actions={<Button onClick={() => setEditing("new")}>New book</Button>} eyebrow="Academy Studio" text="Downloadable PDF books. A book needs its PDF before it can be published." title="Books" />
      <InlineError message={toggle.error} />
      <div className="bg-surface-level-1 rounded-xl shadow-md overflow-hidden">
        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data || loading ? (
          <Loading label="Loading books…" />
        ) : data.items.length === 0 ? (
          <EmptyState action={<Button onClick={() => setEditing("new")}>Create your first book</Button>} icon="menu_book" title="No books yet" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="font-label-caps text-label-caps text-text-muted uppercase tracking-wider border-b border-border-neutral">
                  {["Book", "Status", "Price", "PDF", "Actions"].map((h) => <th key={h} className="py-space-sm px-space-md">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-neutral/50">
                {data.items.map((b) => (
                  <tr key={b._id} className="hover:bg-surface-level-2/50 align-top">
                    <td className="py-space-md px-space-md">
                      <div className="font-title-card text-title-card text-text-primary">{b.title}</div>
                      <div className="font-label-code text-label-code text-text-muted">/{b.slug}</div>
                    </td>
                    <td className="py-space-md px-space-md"><StatusBadge status={b.status} /></td>
                    <td className="py-space-md px-space-md font-label-code text-label-code text-text-primary">{formatPrice(b.priceCents, b.currency)}</td>
                    <td className="py-space-md px-space-md font-label-code text-label-code text-text-secondary">{b.pdfAssetId ? "Attached" : "Missing"}</td>
                    <td className="py-space-md px-space-md">
                      <div className="flex flex-wrap gap-space-xs">
                        <button className={ACTION} onClick={() => setEditing(b)} type="button">Edit</button>
                        <button className={ACTION} disabled={toggle.busy} onClick={() => void toggleStatus(b)} type="button">{b.status === "published" ? "Unpublish" : "Publish"}</button>
                        <button className={`${ACTION} text-status-danger`} onClick={() => { del.setError(null); setDeleting(b); }} type="button">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {deleting && (
        <ConfirmDialog busy={del.busy} error={del.error} message={`Delete "${deleting.title}"? This cannot be undone.`} onCancel={() => setDeleting(null)} onConfirm={() => void confirmDelete()} title="Delete book" />
      )}
    </Page>
  );
}
