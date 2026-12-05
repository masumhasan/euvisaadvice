"use client";

import { useEffect } from "react";
import { Cover } from "@/components/courses/Cover";
import { Icon } from "@/components/ui/Icon";
import type { BookItem, MyBook } from "@/types/academy";
import { BookAction } from "./BookAction";

interface Props {
  book: BookItem;
  owned: MyBook | undefined;
  signedIn: boolean;
  onClose: () => void;
}

export function BookPreviewModal({ book, owned, signedIn, onClose }: Props) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-surface-level-1 border border-gold-hairline rounded-2xl shadow-2xl overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 p-space-md sm:p-space-lg border-b border-border-neutral bg-surface-level-2/50">
          <h3 className="font-title-card text-title-card text-text-primary line-clamp-1">{book.title}</h3>
          <button
            aria-label="Close preview"
            className="w-8 h-8 rounded-lg bg-surface-level-1 border border-border-neutral text-text-muted hover:text-text-primary flex items-center justify-center transition-colors"
            onClick={onClose}
            type="button"
          >
            <Icon className="text-[20px]" name="close" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-space-md sm:p-space-lg grid grid-cols-1 md:grid-cols-12 gap-space-lg">
          <div className="md:col-span-4 flex flex-col items-center gap-space-md">
            <div className="relative w-44 sm:w-52 aspect-[3/4] rounded-lg overflow-hidden shadow-[0_16px_36px_rgba(0,0,0,0.8)] border border-gold-hairline">
              <Cover alt={book.title} icon="menu_book" sizes="260px" src={book.coverUrl} />
            </div>
            <div className="w-full max-w-[13rem]">
              <BookAction book={book} owned={owned} signedIn={signedIn} />
            </div>
          </div>

          <div className="md:col-span-8 space-y-space-lg">
            <p className="font-body-default text-body-default text-text-secondary whitespace-pre-line">{book.description}</p>
            {book.chapters.length > 0 && (
              <section>
                <h4 className="font-label-interactive text-label-interactive text-text-primary uppercase tracking-wider text-[0.8125rem] mb-space-xs">
                  Chapters
                </h4>
                <ol className="space-y-2">
                  {book.chapters.map((chapter, index) => (
                    <li key={`${index}-${chapter.title}`} className="flex gap-3 text-sm">
                      <span className="font-label-code text-primary w-6 flex-shrink-0">{index + 1}.</span>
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
                <h4 className="font-label-interactive text-label-interactive text-text-primary uppercase tracking-wider text-[0.8125rem] mb-space-xs">
                  Exhibits
                </h4>
                <ul className="space-y-1.5">
                  {book.exhibits.map((exhibit, index) => (
                    <li key={`${index}-${exhibit.title}`} className="flex items-center gap-2 text-sm text-text-secondary">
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
    </div>
  );
}
