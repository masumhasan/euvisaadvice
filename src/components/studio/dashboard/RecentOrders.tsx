import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import { formatDate, formatPrice } from "@/lib/format";
import type { Dashboard } from "@/types/academy";
import { EmptyState } from "../common/AsyncState";
import { StatusBadge } from "../common/StatusBadge";

export function RecentOrders({ data }: { data: Dashboard }) {
  return (
    <div className="bg-surface-level-2 p-space-lg rounded-xl border border-gold-hairline">
      <div className="flex items-center justify-between pb-space-sm mb-space-sm border-b border-border-neutral">
        <h2 className="font-title-card text-title-card text-text-primary">Recent transactions</h2>
        <Link className="text-primary hover:underline flex items-center gap-1 text-xs font-label-code" href={ROUTES.studio.students}>
          All orders
          <Icon className="text-[14px]" name="arrow_forward" />
        </Link>
      </div>
      {data.recentOrders.length === 0 ? (
        <EmptyState icon="receipt_long" title="No orders yet" text="Orders appear here as soon as someone checks out." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-neutral font-label-caps text-[11px] text-text-muted uppercase tracking-wider">
                <th className="py-2.5 px-2">Customer</th>
                <th className="py-2.5 px-2">Item</th>
                <th className="py-2.5 px-2">Date</th>
                <th className="py-2.5 px-2 text-right">Amount</th>
                <th className="py-2.5 px-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-neutral/50 font-body-default text-xs">
              {data.recentOrders.map((o) => (
                <tr key={o.id} className="hover:bg-surface-level-1/60 transition-colors">
                  <td className="py-3 px-2 text-text-primary">{o.customerName || o.customerEmail || "Unknown"}</td>
                  <td className="py-3 px-2 text-text-secondary truncate max-w-[220px]">{o.title}</td>
                  <td className="py-3 px-2 text-text-secondary whitespace-nowrap">{formatDate(o.createdAt)}</td>
                  <td className="py-3 px-2 text-right font-label-code text-text-primary font-semibold">{formatPrice(o.amountCents, o.currency)}</td>
                  <td className="py-3 px-2">
                    <StatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
