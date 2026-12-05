import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { CourseCatalog } from "@/components/studio/courses/CourseCatalog";
import { Page, PageHeader } from "@/components/studio/common/PageHeader";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = { title: "Courses" };

export default function StudioCoursesPage() {
  return (
    <Page>
      <PageHeader
        actions={<Button href={ROUTES.studio.newCourse}>New course</Button>}
        eyebrow="Academy Studio"
        text="Edit details, build the curriculum, manage media and publish."
        title="Courses"
      />
      <CourseCatalog />
    </Page>
  );
}
