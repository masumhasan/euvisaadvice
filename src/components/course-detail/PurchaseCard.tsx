"use client";

import Link from "next/link";
import { useState } from "react";
import { Cover } from "@/components/courses/Cover";
import { TermsConsent } from "@/components/courses/TermsConsent";
import { useBuy, useMyEnrollments } from "@/components/courses/useShop";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import { formatPrice } from "@/lib/format";
import type { CourseDetail } from "@/types/academy";
import { PreviewModal } from "./PreviewModal";

const CTA =
  "w-full py-3.5 px-space-md rounded-lg bg-primary hover:bg-gold-hover text-on-primary font-label-interactive text-label-interactive tracking-wide uppercase transition-all shadow-[0_4px_20px_rgba(217,164,65,0.25)] flex items-center justify-center gap-2 disabled:opacity-60";

export function PurchaseCard({ course }: { course: CourseDetail }) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const { data, loading, authed } = useMyEnrollments();
  const { buy, busy, error, alreadyOwned } = useBuy("course", course.id);

  const previewLesson = course.modules.flatMap((m) => m.lessons).find((l) => l.freePreview);
  const owned = alreadyOwned || Boolean(data?.courses.some((c) => c.id === course.id));
  const { priceCents, listPriceCents, currency } = course;
  const discountPct =
    listPriceCents !== null && listPriceCents > priceCents
      ? Math.round(((listPriceCents - priceCents) / listPriceCents) * 100)
      : 0;
  const coursePath = ROUTES.course(course.slug);
  const specs = course.landing.specs ?? [];

  return (
    <aside className="lg:col-span-5 xl:col-span-4 sticky top-24 space-y-space-md" id="preview">
      <div className="rounded-xl bg-surface-level-1 border border-gold-hairline shadow-2xl overflow-hidden">
        <div className="relative w-full aspect-[16/9] bg-surface-level-2">
          <Cover alt={course.title} sizes="(min-width: 1280px) 30vw, 100vw" src={course.coverUrl} />
        </div>

        <div className="p-space-lg space-y-space-md">
          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="font-headline-lg text-[2.25rem] font-bold text-text-primary tracking-tight">
              {formatPrice(priceCents, currency)}
            </span>
            {discountPct > 0 && listPriceCents !== null && (
              <>
                <span className="font-headline-sm text-text-muted line-through text-[1.25rem]">
                  {formatPrice(listPriceCents, currency)}
                </span>
                <span className="px-2 py-0.5 rounded bg-status-success-bg border border-status-success/30 text-status-success font-label-code text-[11px] font-semibold">
                  -{discountPct}%
                </span>
              </>
            )}
          </div>

          <div className="space-y-2">
            {owned ? (
              <Link className={CTA} href={ROUTES.courseOverview(course.slug)}>
                <Icon className="text-[20px]" name="play_circle" />
                <span>Continue learning</span>
              </Link>
            ) : authed ? (
              <>
                {priceCents > 0 && <TermsConsent checked={accepted} onChange={setAccepted} />}
                <button
                  className={CTA}
                  disabled={busy || loading || (priceCents > 0 && !accepted)}
                  onClick={() => buy(accepted)}
                  type="button"
                >
                  <Icon className="text-[20px]" name={busy ? "progress_activity" : "lock_open"} />
                  <span>{busy ? "Please wait…" : priceCents === 0 ? "Start free course" : "Buy course"}</span>
                </button>
              </>
            ) : (
              <Link className={CTA} href={`${ROUTES.login}?next=${encodeURIComponent(coursePath)}`}>
                <Icon className="text-[20px]" name="login" />
                <span>Sign in to buy</span>
              </Link>
            )}
            {error && (
              <p className="text-sm text-status-danger text-center" role="alert">
                {error}
              </p>
            )}
            {previewLesson && !owned && (
              <button
                className="w-full py-2.5 rounded-lg border border-gold-hairline text-text-primary hover:bg-surface-elevated font-label-interactive text-label-interactive flex items-center justify-center gap-2 transition-colors"
                onClick={() => setPreviewOpen(true)}
                type="button"
              >
                <Icon className="text-primary text-[20px]" name="play_arrow" />
                <span>Watch free preview</span>
              </button>
            )}
          </div>

          {specs.length > 0 && (
            <div className="space-y-space-sm pt-2 border-t border-border-neutral">
              <h4 className="font-label-interactive text-label-interactive text-text-primary text-[0.8125rem] uppercase tracking-wider">
                This course includes
              </h4>
              <ul className="space-y-2.5 font-body-muted text-[0.8125rem] text-text-secondary">
                {specs.map((spec, index) => (
                  <li key={`${index}-${spec}`} className="flex items-start gap-2.5">
                    <Icon className="text-primary text-[16px] mt-0.5" filled name="check_circle" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-2 border-t border-border-neutral/60 flex items-center gap-1 text-text-muted font-label-code text-[11px]">
            <Icon className="text-status-success text-[14px]" name="lock" />
            <span>Secure checkout by Stripe</span>
          </div>
        </div>
      </div>

      {previewOpen && previewLesson && (
        <PreviewModal
          lessonId={previewLesson.id}
          nextPath={coursePath}
          onClose={() => setPreviewOpen(false)}
          signedIn={authed}
          title={previewLesson.title}
        />
      )}
    </aside>
  );
}
