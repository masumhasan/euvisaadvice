"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import type { CourseLanding } from "@/types/academy";

type Faq = NonNullable<CourseLanding["faqs"]>[number];

export function FaqAccordion({ faqs }: { faqs: Faq[] }) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="space-y-space-md">
      <div className="border-b border-border-neutral pb-space-sm">
        <h2 className="font-title-card text-title-card text-text-primary">Frequently Asked Questions</h2>
      </div>
      <div className="space-y-space-xs">
        {faqs.map((faq, index) => {
          const isOpen = open === index;
          return (
            <div key={`${index}-${faq.question}`} className="rounded-lg border border-border-neutral bg-surface-level-1 overflow-hidden">
              <button
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between p-space-md text-left transition-colors hover:bg-surface-level-2"
                onClick={() => setOpen(isOpen ? null : index)}
                type="button"
              >
                <span className="font-title-card text-[0.9375rem] text-text-primary">{faq.question}</span>
                <Icon className="text-text-secondary text-[20px]" name={isOpen ? "remove" : "add"} />
              </button>
              {isOpen && (
                <div className="p-space-md pt-0 text-text-secondary font-body-default text-body-default border-t border-border-neutral/40 whitespace-pre-line">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
