import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/studio/common/PageHeader";
import { DashboardView } from "@/components/studio/dashboard/DashboardView";

export const metadata: Metadata = { title: "Dashboard" };

export default function StudioDashboardPage() {
  return (
    <Page className="space-y-space-xl">
      <PageHeader eyebrow="Academy Studio" title="Dashboard" text="Revenue, students and recent orders." />
      <DashboardView />
    </Page>
  );
}
