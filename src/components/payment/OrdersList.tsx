"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, Loading } from "@/components/studio/common/AsyncState";
import { StatusBadge } from "@/components/studio/common/StatusBadge";
import { ROUTES } from "@/constants/routes";
import { formatDate, formatPrice } from "@/lib/format";
import { useApi } from "@/lib/useApi";
import type { OrderView } from "@/types/academy";
import { InvoiceButton } from "./InvoiceButton";

/** Purchase history: every paid or refunded order, with its invoice. */
export function OrdersList() {
  const { data, error, loading, reload } = useApi<{ orders: OrderView[] }>("/academy/me/orders");

  let body;
  if (error) body = <ErrorState error={error} onRetry={reload} />;
  else if (loading || !data) body = <Loading label="Loading your orders…" />;
  else if (data.orders.length === 0) {
    body = <EmptyState action={<Button href={ROUTES.courses}>Browse courses</Button>} icon="receipt_long" text="Your purchases will be listed here." title="No orders yet" />;
  } else {
    body = (
      <ul className="divide-y divide-border-neutral/60">
        {data.orders.map((o) => (
          <li key={o.id} className="py-space-md flex flex-wrap items-center justify-between gap-space-sm">
            <div className="min-w-0 space-y-1">
              <p className="font-label-interactive text-label-interactive text-text-primary">{o.items.map((i) => i.title).join(", ")}</p>
              <p className="font-label-code text-label-code text-text-muted">
                {formatDate(o.paidAt ?? o.createdAt, true)} · {o.id}
              </p>
            </div>
            <div className="flex items-center gap-space-sm">
              <span className="font-label-code text-label-code text-text-primary">{formatPrice(o.amountCents, o.currency)}</span>
              <StatusBadge status={o.status} />
              {o.status === "paid" && o.hasInvoice && <InvoiceButton orderId={o.id} />}
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="w-full max-w-[900px] mx-auto px-gutter py-space-xl space-y-space-lg">
      <nav className="font-label-code text-[0.8125rem] text-text-secondary">
        <Link className="hover:text-primary" href={ROUTES.myLearning}>
          My Learning
        </Link>
        <span> / </span>
        <span className="text-text-primary">Orders</span>
      </nav>
      <h1 className="font-headline-lg text-headline-lg text-text-primary tracking-tight">Order history</h1>
      <div className="bg-surface-level-1 rounded-xl border border-gold-hairline px-space-lg shadow-xl">{body}</div>
    </div>
  );
}
