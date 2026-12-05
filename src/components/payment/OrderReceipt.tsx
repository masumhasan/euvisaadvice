import { formatDate, formatPrice } from "@/lib/format";
import type { OrderView } from "@/types/academy";
import { InvoiceButton } from "./InvoiceButton";

export function OrderReceipt({ order }: { order: OrderView }) {
  return (
    <section className="lg:col-span-5 bg-surface-level-1 border border-border-neutral rounded-xl p-space-lg space-y-space-md">
      <h2 className="font-title-card text-title-card text-text-primary border-b border-border-neutral pb-space-sm">
        Receipt
      </h2>
      <ul className="space-y-2">
        {order.items.map((item) => (
          <li key={`${item.kind}-${item.itemId}`} className="flex justify-between gap-3 text-sm">
            <span className="text-text-secondary">{item.title}</span>
            <span className="text-text-primary font-label-code">{formatPrice(item.priceCents, order.currency)}</span>
          </li>
        ))}
      </ul>
      {order.discountCents > 0 && (
        <div className="flex justify-between text-sm text-status-success">
          <span>Promo code</span>
          <span className="font-label-code">-{formatPrice(order.discountCents, order.currency)}</span>
        </div>
      )}
      <div className="flex justify-between pt-space-sm border-t border-border-neutral font-title-card text-text-primary">
        <span>Total paid</span>
        <span>{formatPrice(order.amountCents, order.currency)}</span>
      </div>
      <dl className="text-xs font-label-code text-text-muted space-y-1">
        <div className="flex justify-between gap-3">
          <dt>Date</dt>
          <dd>{formatDate(order.paidAt ?? order.createdAt, true)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Order</dt>
          <dd className="break-all text-right">{order.id}</dd>
        </div>
      </dl>
      {order.hasInvoice && (
        <div className="flex justify-end">
          <InvoiceButton orderId={order.id} />
        </div>
      )}
    </section>
  );
}
