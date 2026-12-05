"use client";

import Link from "next/link";
import { Cover } from "@/components/courses/Cover";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import { formatPrice } from "@/lib/format";
import type { BookItem, MyBook } from "@/types/academy";
import { BookAction } from "./BookAction";

interface BookCardProps {
  book: BookItem;
  owned: MyBook | undefined;
  signedIn: boolean;
  onPreview: (book: BookItem) => void;
}

export function BookCard({ book, owned, signedIn, onPreview }: BookCardProps) {
  return (
    <div className="group bg-surface-level-2 border border-gold-hairline hover:border-gold-hairline-bright rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5">
      <div>
        <button
          aria-label={`Preview ${book.title}`}
          className="relative w-full bg-surface-elevated/70 p-6 flex items-center justify-center overflow-hidden border-b border-border-neutral"
          onClick={() => onPreview(book)}
          type="button"
        >
          <div className="relative w-44 sm:w-48 aspect-[3/4] rounded-md overflow-hidden shadow-[0_16px_36px_rgba(0,0,0,0.85)] border border-gold-hairline transition-transform duration-500 group-hover:scale-105">
            <Cover alt={book.title} icon="menu_book" sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" src={book.coverUrl} />
            <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/80 via-black/30 to-transparent pointer-events-none" />
          </div>
        </button>
        <div className="p-space-md sm:p-space-lg flex flex-col gap-2">
          <h4 className="font-title-card text-title-card text-text-primary group-hover:text-primary transition-colors line-clamp-2">
            <Link href={ROUTES.book(book.slug)}>{book.title}</Link>
          </h4>
          <p className="font-body-muted text-xs text-text-secondary line-clamp-3">{book.description}</p>
          <p className="text-[11px] font-label-code text-text-muted">
            {book.chapters.length} {book.chapters.length === 1 ? "chapter" : "chapters"} • PDF
          </p>
        </div>
      </div>
      <div className="p-space-md sm:p-space-lg pt-3 border-t border-border-neutral/60">
        <div className="font-headline-md text-headline-sm font-bold text-text-primary mb-3">
          {formatPrice(book.priceCents, book.currency)}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-surface-level-1 hover:bg-surface-elevated text-text-secondary hover:text-text-primary border border-border-neutral hover:border-gold-hairline font-label-interactive text-xs transition-colors"
            onClick={() => onPreview(book)}
            type="button"
          >
            <Icon className="text-[15px]" name="menu_book" />
            <span>Preview</span>
          </button>
          <BookAction book={book} owned={owned} signedIn={signedIn} />
        </div>
      </div>
    </div>
  );
}
