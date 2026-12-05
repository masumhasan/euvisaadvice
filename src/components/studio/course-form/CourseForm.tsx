"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { admin } from "@/lib/studio";
import type { AdminCourse } from "@/types/academy";
import { InlineError } from "../common/AsyncState";
import { Page, PageHeader } from "../common/PageHeader";
import { useAction } from "../common/useAction";
import { BasicsSection } from "./BasicsSection";
import { courseFormPayload, EMPTY_COURSE_FORM, formFromCourse, type CourseFormState } from "./courseFormModel";
import { InstructorSection, LandingSection } from "./LandingSections";

/** One form for both /studio/courses/new (no `course`) and /studio/courses/[id]/edit. */
export function CourseForm({ course }: { course?: AdminCourse }) {
  const router = useRouter();
  const [form, setForm] = useState<CourseFormState>(() => (course ? formFromCourse(course) : EMPTY_COURSE_FORM));
  const [saved, setSaved] = useState(false);
  const { run, busy, error, setError } = useAction();

  const set = <K extends keyof CourseFormState>(key: K, value: CourseFormState[K]) => {
    setSaved(false);
    setForm((f) => ({ ...f, [key]: value }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = courseFormPayload(form);
    if ("error" in payload) return setError(payload.error);
    if (course) {
      const res = await run(() => admin<{ course: AdminCourse }>(`/courses/${course._id}`, { method: "PATCH", body: payload.body }));
      if (res) setSaved(true);
    } else {
      // The backend always creates a draft; go straight to its curriculum.
      const res = await run(() => admin<{ course: AdminCourse }>("/courses", { method: "POST", body: payload.body }));
      if (res) router.push(ROUTES.studio.curriculum(res.course._id));
    }
  }

  return (
    <Page>
      <PageHeader
        actions={
          course && (
            <>
              <Button href={ROUTES.studio.curriculum(course._id)} variant="secondary">Curriculum</Button>
              <Button href={ROUTES.studio.upload(course._id)} variant="secondary">Media</Button>
            </>
          )
        }
        eyebrow="Academy Studio"
        text={course ? `Status: ${course.status}. Publish from the course list or the curriculum page.` : "New courses start as drafts. Add lessons next, then publish."}
        title={course ? "Edit course details" : "New course"}
      />
      <form className="space-y-space-lg" noValidate onSubmit={(e) => void submit(e)}>
        <BasicsSection form={form} set={set} />
        <LandingSection form={form} set={set} />
        <InstructorSection form={form} set={set} />
        <InlineError message={error} />
        {saved && <p className="font-body-muted text-body-muted text-status-success" role="status">Saved.</p>}
        <div className="flex gap-space-sm">
          <Button disabled={busy} type="submit">
            {busy ? "Saving…" : course ? "Save changes" : "Create draft and add lessons"}
          </Button>
          <Button href={ROUTES.studio.courses} variant="ghost">Back to courses</Button>
        </div>
      </form>
    </Page>
  );
}
