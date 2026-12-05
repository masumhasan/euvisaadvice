"use client";

import { useState } from "react";
import { useMyEnrollments } from "@/components/courses/useShop";
import type { BookItem } from "@/types/academy";
import { BookCard } from "./BookCard";
import { BookPreviewModal } from "./BookPreviewModal";

/** PDF books from the catalog; renders nothing when no book is published. */
export function PdfBooksSection({ books }: { books: BookItem[] }) {
  const [preview, setPreview] = useState<BookItem | null>(null);
  const { data, authed } = useMyEnrollments();
  const ownedBy = (book: BookItem) => data?.books.find((b) => b.id === book.id);

  if (books.length === 0) return null;
  return (
    <section className="max-w-[1440px] mx-auto px-gutter mb-space-3xl w-full" id="books">
      <div className="mb-space-lg">
        <h3 className="font-headline-md text-headline-md text-text-primary">PDF books</h3>
        <p className="font-body-muted text-body-muted text-text-secondary">Download-ready guides you keep.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-space-lg">
        {books.map((book) => (
          <BookCard key={book.id} book={book} onPreview={setPreview} owned={ownedBy(book)} signedIn={authed} />
        ))}
      </div>
      {preview && (
        <BookPreviewModal
          book={preview}
          onClose={() => setPreview(null)}
          owned={ownedBy(preview)}
          signedIn={authed}
        />
      )}
    </section>
  );
}
