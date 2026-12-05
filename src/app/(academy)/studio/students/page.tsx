import type { Metadata } from "next";
import { StudentsView } from "@/components/studio/students/StudentsView";

export const metadata: Metadata = { title: "Students & orders" };

export default function StudentsPage() {
  return <StudentsView />;
}
