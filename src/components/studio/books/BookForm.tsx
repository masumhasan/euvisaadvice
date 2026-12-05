"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { admin, centsToEuros, eurosToCents } from "@/lib/studio";
import type { AdminBook } from "@/types/academy";
import { InlineError } from "../common/AsyncState";
import { Panel } from "../common/PageHeader";
import { useAction } from "../common/useAction";
import { Field, INPUT_CLASS } from "../forms/Field";
import { ImageField } from "../forms/ImageField";
import { PairListEditor, StringListEditor } from "../forms/ListEditors";
import { AssetUploader } from "../upload/AssetUploader";

interface Props {
  /** Undefined creates a new (draft) book. */
  book?: AdminBook;
  onDone: () => void;
}

/** Create or edit a book. Publishing happens from the list, where the backend checks the PDF. */
export function BookForm({ book, onDone }: Props) {
  const [title, setTitle] = useState(book?.title ?? "");
  const [slug, setSlug] = useState(book?.slug ?? "");
  const [description, setDescription] = useState(book?.description ?? "");
  const [chapters, setChapters] = useState(() => (book?.chapters ?? []).map((c) => ({ title: c.title, summary: c.summary ?? "" })));
  const [exhibits, setExhibits] = useState(() => (book?.exhibits ?? []).map((e) => e.title));
  const [price, setPrice] = useState(centsToEuros(book?.priceCents));
  const [currency, setCurrency] = useState(book?.currency ?? "eur");
  const [coverAssetId, setCoverAssetId] = useState<string | null>(book?.coverAssetId ?? null);
  const [pdfAssetId, setPdfAssetId] = useState<string | null>(book?.pdfAssetId ?? null);
  const [pdfName, setPdfName] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const { run, busy, error } = useAction();

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const priceCents = eurosToCents(price);
    if (!title.trim()) return setProblem("Title is required.");
    if (priceCents === null) return setProblem("Enter a price in euros.");
    if (currency.trim().length !== 3) return setProblem("Currency must be a 3-letter code, e.g. eur.");
    setProblem(null);
    const body = {
      title: title.trim(),
      ...(slug.trim() ? { slug: slug.trim().toLowerCase() } : {}),
      description: description.trim(),
      chapters: chapters.filter((c) => c.title.trim()).map((c) => ({ title: c.title.trim(), summary: c.summary.trim() })),
      exhibits: exhibits.filter((x) => x.trim()).map((x) => ({ title: x.trim() })),
      priceCents,
      currency: currency.trim().toLowerCase(),
      coverAssetId,
      pdfAssetId,
    };
    const res = await run(() => (book ? admin(`/books/${book._id}`, { method: "PATCH", body }) : admin("/books", { method: "POST", body })));
    if (res) onDone();
  }

  return (
    <form className="space-y-space-lg" noValidate onSubmit={(e) => void save(e)}>
      <Panel className="space-y-space-md">
        <h2 className="font-title-card text-title-card text-text-primary">{book ? "Edit book" : "New book"}</h2>
        <Field htmlFor="b-title" label="Title" required>
          <input className={INPUT_CLASS} id="b-title" maxLength={200} onChange={(e) => setTitle(e.target.value)} value={title} />
        </Field>
        <Field hint="Leave empty to generate from the title" htmlFor="b-slug" label="Slug (URL)">
          <input className={INPUT_CLASS} id="b-slug" onChange={(e) => setSlug(e.target.value)} value={slug} />
        </Field>
        <Field htmlFor="b-desc" label="Description">
          <textarea className={INPUT_CLASS} id="b-desc" maxLength={5000} onChange={(e) => setDescription(e.target.value)} rows={5} value={description} />
        </Field>
        <div className="grid grid-cols-2 gap-space-md max-w-md">
          <Field htmlFor="b-price" label="Price (EUR)" required>
            <input className={INPUT_CLASS} id="b-price" inputMode="decimal" onChange={(e) => setPrice(e.target.value)} placeholder="29.00" value={price} />
          </Field>
          <Field htmlFor="b-cur" label="Currency">
            <input className={INPUT_CLASS} id="b-cur" maxLength={3} onChange={(e) => setCurrency(e.target.value)} value={currency} />
          </Field>
        </div>
        <Field label="Cover image">
          <ImageField assetId={coverAssetId} onChange={setCoverAssetId} />
        </Field>
        <Field hint={pdfAssetId ? "PDF attached" : "Required before the book can be published"} label="Book PDF">
          <AssetUploader kind="pdf" label={pdfAssetId ? "Replace PDF" : "Upload PDF"} onUploaded={(a) => { setPdfAssetId(a.id); setPdfName(a.originalName); }} />
          {pdfAssetId && (
            <p className="font-label-code text-label-code text-text-secondary mt-space-xs">
              {pdfName ?? "Current PDF"}{" "}
              <button className="text-status-danger hover:underline ml-2" onClick={() => { setPdfAssetId(null); setPdfName(null); }} type="button">Remove</button>
            </p>
          )}
        </Field>
      </Panel>
      <Panel className="space-y-space-md">
        <Field label="Chapters">
          <PairListEditor addLabel="Add chapter" items={chapters} keys={["title", "summary"]} labels={["Chapter title", "Summary"]} multiline onChange={setChapters} />
        </Field>
        <Field label="Exhibits">
          <StringListEditor addLabel="Add exhibit" items={exhibits} onChange={setExhibits} placeholder="Exhibit title" />
        </Field>
      </Panel>
      <InlineError message={problem ?? error} />
      <div className="flex gap-space-sm">
        <Button disabled={busy} type="submit">{busy ? "Saving…" : book ? "Save changes" : "Create draft"}</Button>
        <Button onClick={onDone} variant="ghost">Cancel</Button>
      </div>
    </form>
  );
}
