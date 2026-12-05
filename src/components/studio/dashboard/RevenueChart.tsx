import { formatPrice } from "@/lib/format";
import type { Dashboard } from "@/types/academy";

const monthLabel = (key: string) =>
  new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" }).format(new Date(`${key}-01T00:00:00Z`));

/** Plain-div bar chart of paid revenue per month. */
export function RevenueChart({ data }: { data: Dashboard }) {
  const { monthly } = data.revenue;
  const max = Math.max(1, ...monthly.map((m) => m.cents));

  return (
    <div className="lg:col-span-7 bg-surface-level-2 p-space-lg rounded-xl border border-gold-hairline">
      <h2 className="font-title-card text-title-card text-text-primary">Revenue by month</h2>
      <p className="font-body-muted text-body-muted text-text-muted pb-space-md border-b border-border-neutral">Paid orders, last {monthly.length} months</p>
      <ul aria-label="Revenue by month" className="flex items-end gap-space-sm h-56 pt-space-md">
        {monthly.map((m) => (
          <li key={m.month} className="flex-1 h-full flex flex-col justify-end items-center gap-1 min-w-0">
            <span className="font-label-code text-[11px] text-text-secondary truncate max-w-full">{formatPrice(m.cents, data.currency)}</span>
            <div
              className="w-full max-w-14 rounded-t bg-primary-container"
              style={{ height: `${m.cents === 0 ? 2 : Math.max(4, (m.cents / max) * 80)}%` }}
              title={`${m.month}: ${formatPrice(m.cents, data.currency)}`}
            />
            <span className="font-label-code text-[11px] text-text-muted">{monthLabel(m.month)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
