import { Panel } from "../common/PageHeader";
import { Field, INPUT_CLASS, SelectField, Toggle } from "../forms/Field";
import { ImageField } from "../forms/ImageField";
import { TagInput } from "../forms/TagInput";
import { slugFromTitle, type CourseFormState } from "./courseFormModel";

export interface SectionProps {
  form: CourseFormState;
  set: <K extends keyof CourseFormState>(key: K, value: CourseFormState[K]) => void;
}

const FORMATS = [
  { value: "video", label: "Video course" },
  { value: "ebook", label: "E-book" },
] as const;

export function BasicsSection({ form, set }: SectionProps) {
  return (
    <Panel className="space-y-space-md">
      <h2 className="font-title-card text-title-card text-text-primary">Basics</h2>
      <Field htmlFor="title" label="Title" required>
        <input className={INPUT_CLASS} id="title" maxLength={200} onChange={(e) => set("title", e.target.value)} value={form.title} />
      </Field>
      <Field hint="Leave empty to generate from the title" htmlFor="slug" label="Slug (URL)">
        <input className={INPUT_CLASS} id="slug" onChange={(e) => set("slug", e.target.value)} placeholder={slugFromTitle(form.title)} value={form.slug} />
      </Field>
      <Field hint="Press Enter to add" htmlFor="categories" label="Categories">
        <TagInput id="categories" onChange={(v) => set("categories", v)} placeholder="e.g. blue-card" value={form.categories} />
      </Field>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
        <Field htmlFor="format" label="Format">
          <SelectField id="format" onChange={(v) => set("format", v)} options={[...FORMATS]} value={form.format} />
        </Field>
        <Field hint="0 makes it free (instant enrolment)" htmlFor="price" label="Price (EUR)" required>
          <input className={INPUT_CLASS} id="price" inputMode="decimal" onChange={(e) => set("price", e.target.value)} placeholder="99.00" value={form.price} />
        </Field>
        <Field htmlFor="listPrice" label="List price (EUR)">
          <input className={INPUT_CLASS} id="listPrice" inputMode="decimal" onChange={(e) => set("listPrice", e.target.value)} placeholder="optional, shown struck through" value={form.listPrice} />
        </Field>
        <Field htmlFor="currency" label="Currency">
          <input className={INPUT_CLASS} id="currency" maxLength={3} onChange={(e) => set("currency", e.target.value)} value={form.currency} />
        </Field>
      </div>
      <div className="flex items-center gap-space-sm">
        <Toggle checked={form.featured} label="Featured" onChange={(v) => set("featured", v)} />
        <span className="font-label-interactive text-label-interactive text-text-primary">Featured on the course catalog</span>
      </div>
      <Field label="Cover image">
        <ImageField assetId={form.coverAssetId} onChange={(v) => set("coverAssetId", v)} />
      </Field>
    </Panel>
  );
}
