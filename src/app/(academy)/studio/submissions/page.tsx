import type { Metadata } from "next";
import { SubmissionsView } from "@/components/studio/submissions/SubmissionsView";

export const metadata: Metadata = { title: "Assignments" };

export default function SubmissionsPage() {
  return <SubmissionsView />;
}
