import type { Metadata } from "next";
import { CompletionView } from "@/components/learn/CompletionView";

export const metadata: Metadata = { title: "Course complete" };

export default function CompletePage() {
  return <CompletionView />;
}
