import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookDetail } from "@/components/books/BookDetail";
import { serverGet } from "@/lib/api";
import type { BookItem } from "@/types/academy";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const load = (slug: string) => serverGet<{ book: BookItem }>(`/academy/books/${encodeURIComponent(slug)}`);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await load(slug);
  return { title: data?.book.title ?? "Book not found" };
}

export default async function BookPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) notFound();
  return <BookDetail book={data.book} />;
}
