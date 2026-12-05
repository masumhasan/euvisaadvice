"use client";

import Link from "next/link";
import { Cover } from "@/components/courses/Cover";
import { useMyEnrollments } from "@/components/courses/useShop";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import { formatPrice } from "@/lib/format";
import type { BookItem } from "@/types/academy";
import { BookAction } from "./BookAction";

/** Full page for one book: cover, price/buy-or-download button, description, chapters and exhibits. */
export function BookDetail({ book }: { book: BookItem }) {
  const { data, authed } = useMyEnrollments();
  const owned = data?.books.find((b) => b.id === book.id);

  return (
    <div className="max-w-[1100px] mx-auto px-gutter py-space-xl space-y-space-lg">
      <nav className="font-label-code text-[0.8125rem] text-text-secondary">
        <Link className="hover:text-primary" href={`${ROUTES.courses}#books`}>
          Catalog
        </Link>
        <span> / </span>
        <span className="text-text-primary">{book.title}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-space-xl items-start">
        <div className="md:col-span-4 flex flex-col items-center gap-space-md">
          <div className="relative w-52 aspect-[3/4] rounded-lg overflow-hidden shadow-[0_16px_36px_rgba(0,0,0,0.8)] border border-gold-hairline">
            <Cover alt={book.title} icon="menu_book" sizes="260px" src={book.coverUrl} />
          </div>
          <p className="font-headline-md text-headline-md text-text-primary">{formatPrice(book.priceCents, book.currency)}</p>
          <div className="w-full max-w-[13rem]">
            <BookAction book={book} owned={owned} signedIn={authed} />
          </div>
        </div>

        <div className="md:col-span-8 space-y-space-lg">
          <h1 className="font-headline-lg text-headline-lg text-text-primary tracking-tight">{book.title}</h1>
          <p className="font-body-default text-body-default text-text-secondary whitespace-pre-line">{book.description}</p>
          {book.chapters.length > 0 && (
            <section>
              <h2 className="font-title-card text-title-card text-text-primary mb-space-xs">Chapters</h2>
              <ol className="space-y-2">
                {book.chapters.map((chapter, i) => (
                  <li key={`${i}-${chapter.title}`} className="flex gap-3 text-sm">
                    <span className="font-label-code text-primary w-6 shrink-0">{i + 1}.</span>
                    <div>
                      <p className="text-text-primary">{chapter.title}</p>
                      {chapter.summary && <p className="text-text-muted text-xs">{chapter.summary}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {book.exhibits.length > 0 && (
            <section>
              <h2 className="font-title-card text-title-card text-text-primary mb-space-xs">Exhibits</h2>
              <ul className="space-y-1.5">
                {book.exhibits.map((exhibit, i) => (
                  <li key={`${i}-${exhibit.title}`} className="flex items-center gap-2 text-sm text-text-secondary">
                    <Icon className="text-primary text-[16px]" name="description" />
                    {exhibit.title}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
