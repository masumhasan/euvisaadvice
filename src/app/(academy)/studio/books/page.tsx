import type { Metadata } from "next";
import { BooksView } from "@/components/studio/books/BooksView";

export const metadata: Metadata = { title: "Books" };

export default function StudioBooksPage() {
  return <BooksView />;
}
