"use client";

import Link from "next/link";
import { useState } from "react";
import { TermsConsent } from "@/components/courses/TermsConsent";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import { useBuy } from "@/components/courses/useShop";
import { mediaUrl } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { BookItem, MyBook } from "@/types/academy";

const BTN =
  "inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-primary hover:bg-gold-hover text-on-primary font-label-interactive text-xs font-semibold transition-colors shadow-sm disabled:opacity-60";

interface Props {
  book: BookItem;
  /** The learner's copy when they own the book. */
  owned: MyBook | undefined;
  signedIn: boolean;
}

/** Buy (Stripe checkout), sign-in prompt, or Download PDF, depending on who is looking. */
export function BookAction({ book, owned, signedIn }: Props) {
  const [accepted, setAccepted] = useState(false);
  const { buy, busy, error, alreadyOwned } = useBuy("book", book.id);

  if (owned || alreadyOwned) {
    const href = mediaUrl(owned?.downloadUrl);
    return href ? (
      <a className={BTN} href={href}>
        <Icon className="text-[15px]" name="download" />
        <span>Download PDF</span>
      </a>
    ) : (
      <Link className={BTN} href={ROUTES.myLearning}>
        <Icon className="text-[15px]" name="library_books" />
        <span>In My Learning</span>
      </Link>
    );
  }

  const label = book.priceCents === 0 ? "Get it free" : `Buy ${formatPrice(book.priceCents, book.currency)}`;
  return (
    <div className="flex flex-col gap-1">
      {signedIn ? (
        <>
          {book.priceCents > 0 && <TermsConsent checked={accepted} compact onChange={setAccepted} />}
          <button className={BTN} disabled={busy || (book.priceCents > 0 && !accepted)} onClick={() => buy(accepted)} type="button">
            <Icon className="text-[15px]" name={busy ? "progress_activity" : "lock_open"} />
            <span>{busy ? "Please wait…" : label}</span>
          </button>
        </>
      ) : (
        <Link className={BTN} href={`${ROUTES.login}?next=${encodeURIComponent(ROUTES.courses)}`}>
          <Icon className="text-[15px]" name="login" />
          <span>Sign in to buy</span>
        </Link>
      )}
      {error && (
        <p className="text-xs text-status-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
