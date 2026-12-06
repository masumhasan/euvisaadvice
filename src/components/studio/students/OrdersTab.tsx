"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatDate, formatPrice } from "@/lib/format";
import { admin, useAdmin } from "@/lib/studio";
import type { AdminOrder, OrderStatus, Paged } from "@/types/academy";
import { EmptyState, ErrorState, Loading } from "../common/AsyncState";
import { ConfirmDialog } from "../common/ConfirmDialog";
import { Pager } from "../common/Pager";
import { StatusBadge } from "../common/StatusBadge";
import { useAction } from "../common/useAction";

const LIMIT = 20;
type Filter = "all" | OrderStatus;
const FILTERS: Filter[] = ["all", "paid", "pending", "refunded", "failed", "disputed"];

export function OrdersTab() {
  const [status, setStatus] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const [refunding, setRefunding] = useState<AdminOrder | null>(null);
  const refund = useAction();
  const { data, error, loading, reload } = useAdmin<Paged<AdminOrder>>(`/orders?page=${page}&limit=${LIMIT}${status === "all" ? "" : `&status=${status}`}`);

  async function confirmRefund() {
    if (!refunding) return;
    if ((await refund.run(() => admin(`/orders/${refunding._id}/refund`, { method: "POST" }))) !== undefined) {
      setRefunding(null);
      reload();
    }
  }

  return (
    <div className="space-y-space-lg">
      <div className="flex flex-wrap gap-space-xs">
        {FILTERS.map((f) => (
          <Button key={f} className="capitalize" onClick={() => { setStatus(f); setPage(1); }} size="sm" variant={status === f ? "primary" : "secondary"}>{f}</Button>
        ))}
      </div>
      <div className="bg-surface-level-1 rounded-xl shadow-md overflow-hidden">
        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data || loading ? (
          <Loading label="Loading orders…" />
        ) : data.items.length === 0 ? (
          <EmptyState icon="receipt_long" text="Orders show up here as soon as someone checks out." title="No orders" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="font-label-caps text-label-caps text-text-muted uppercase tracking-wider border-b border-border-neutral">
                  {["Date", "Customer", "Items", "Provider", "Amount", "Status", ""].map((h) => <th key={h} className="py-space-sm px-space-md">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-neutral/50 font-body-muted text-body-muted">
                {data.items.map((o) => (
                  <tr key={o._id} className="hover:bg-surface-level-2/50 align-top">
                    <td className="py-space-sm px-space-md text-text-secondary whitespace-nowrap">{formatDate(o.createdAt, true)}</td>
                    <td className="py-space-sm px-space-md text-text-primary">
                      {o.customer ? `${o.customer.firstName} ${o.customer.lastName}`.trim() || o.customer.email : "Unknown"}
                      {o.customer && <div className="font-label-code text-label-code text-text-muted">{o.customer.email}</div>}
                    </td>
                    <td className="py-space-sm px-space-md text-text-secondary">{o.items.map((i) => i.title).join(", ")}</td>
                    <td className="py-space-sm px-space-md text-text-secondary capitalize">{o.provider}</td>
                    <td className="py-space-sm px-space-md font-label-code text-label-code text-text-primary">{formatPrice(o.amountCents, o.currency)}</td>
                    <td className="py-space-sm px-space-md"><StatusBadge status={o.status} /></td>
                    <td className="py-space-sm px-space-md text-right">
                      {o.status === "paid" && <Button onClick={() => { refund.setError(null); setRefunding(o); }} size="sm" variant="ghost">Refund</Button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {data && <Pager limit={LIMIT} onPage={setPage} page={page} total={data.total} />}
      {refunding && (
        <ConfirmDialog
          busy={refund.busy}
          confirmLabel="Refund in full"
          error={refund.error}
          message={`Refund ${formatPrice(refunding.amountCents, refunding.currency)} to ${refunding.customer?.email ?? "the customer"} through Stripe? Their access to ${refunding.items.map((i) => i.title).join(", ")} is removed straight away.`}
          onCancel={() => setRefunding(null)}
          onConfirm={() => void confirmRefund()}
          title="Refund order"
        />
      )}
    </div>
  );
}
