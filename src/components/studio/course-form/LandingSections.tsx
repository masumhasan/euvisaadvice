import { Panel } from "../common/PageHeader";
import { Field, INPUT_CLASS } from "../forms/Field";
import { PairListEditor, StringListEditor } from "../forms/ListEditors";
import type { SectionProps } from "./BasicsSection";

export function LandingSection({ form, set }: SectionProps) {
  return (
    <Panel className="space-y-space-md">
      <h2 className="font-title-card text-title-card text-text-primary">Landing page</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
        <Field htmlFor="overline" label="Overline">
          <input className={INPUT_CLASS} id="overline" maxLength={100} onChange={(e) => set("overline", e.target.value)} value={form.overline} />
        </Field>
        <Field htmlFor="language" label="Language">
          <input className={INPUT_CLASS} id="language" maxLength={50} onChange={(e) => set("language", e.target.value)} placeholder="English" value={form.language} />
        </Field>
      </div>
      <Field htmlFor="subtitle" label="Subtitle">
        <input className={INPUT_CLASS} id="subtitle" maxLength={300} onChange={(e) => set("subtitle", e.target.value)} value={form.subtitle} />
      </Field>
      <Field htmlFor="lead" label="Lead paragraph">
        <textarea className={INPUT_CLASS} id="lead" maxLength={2000} onChange={(e) => set("lead", e.target.value)} rows={4} value={form.lead} />
      </Field>
      <Field label="Specs (short facts shown on the page)">
        <StringListEditor addLabel="Add spec" items={form.specs} onChange={(v) => set("specs", v)} />
      </Field>
      <Field label="Outcomes">
        <PairListEditor addLabel="Add outcome" items={form.outcomes} keys={["title", "text"]} labels={["Title", "Text"]} multiline onChange={(v) => set("outcomes", v)} />
      </Field>
      <Field label="Prerequisites">
        <PairListEditor addLabel="Add prerequisite" items={form.prerequisites} keys={["label", "text"]} labels={["Label", "Text"]} multiline onChange={(v) => set("prerequisites", v)} />
      </Field>
      <Field label="FAQs">
        <PairListEditor addLabel="Add FAQ" items={form.faqs} keys={["question", "answer"]} labels={["Question", "Answer"]} multiline onChange={(v) => set("faqs", v)} />
      </Field>
    </Panel>
  );
}

export function InstructorSection({ form, set }: SectionProps) {
  return (
    <Panel className="space-y-space-md">
      <h2 className="font-title-card text-title-card text-text-primary">Instructor and legal notice</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
        <Field htmlFor="iname" label="Name">
          <input className={INPUT_CLASS} id="iname" maxLength={120} onChange={(e) => set("instructorName", e.target.value)} value={form.instructorName} />
        </Field>
        <Field htmlFor="ititle" label="Title">
          <input className={INPUT_CLASS} id="ititle" maxLength={150} onChange={(e) => set("instructorTitle", e.target.value)} value={form.instructorTitle} />
        </Field>
        <Field htmlFor="iloc" label="Location">
          <input className={INPUT_CLASS} id="iloc" maxLength={120} onChange={(e) => set("instructorLocation", e.target.value)} value={form.instructorLocation} />
        </Field>
      </div>
      <Field htmlFor="ibio" label="Bio">
        <textarea className={INPUT_CLASS} id="ibio" maxLength={2000} onChange={(e) => set("instructorBio", e.target.value)} rows={4} value={form.instructorBio} />
      </Field>
      <Field htmlFor="legal" label="Legal notice">
        <textarea className={INPUT_CLASS} id="legal" maxLength={2000} onChange={(e) => set("legalNotice", e.target.value)} rows={3} value={form.legalNotice} />
      </Field>
    </Panel>
  );
}
