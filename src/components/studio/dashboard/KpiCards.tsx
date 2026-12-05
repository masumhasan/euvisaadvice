import { Icon } from "@/components/ui/Icon";
import { formatPrice } from "@/lib/format";
import type { Dashboard } from "@/types/academy";

export function KpiCards({ data }: { data: Dashboard }) {
  const money = (cents: number) => formatPrice(cents, data.currency);
  const cards = [
    { label: "Total revenue", icon: "payments", value: money(data.revenue.totalCents) },
    { label: "Last 30 days", icon: "trending_up", value: money(data.revenue.last30DaysCents) },
    { label: "Active students", icon: "group", value: String(data.students.active) },
    { label: "Paid orders", icon: "receipt_long", value: String(data.orders.paid), note: `${data.orders.pending} pending` },
    { label: "Courses", icon: "auto_stories", value: `${data.courses.published} live`, note: `${data.courses.draft} draft` },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-space-md">
      {cards.map((card) => (
        <div key={card.label} className="bg-surface-level-2 p-space-md rounded-xl border border-gold-hairline">
          <div className="flex items-start justify-between">
            <span className="font-label-caps text-label-caps text-text-muted uppercase tracking-wider">{card.label}</span>
            <Icon className="text-primary text-[20px]" name={card.icon} />
          </div>
          <div className="mt-space-sm font-headline-md text-headline-md text-text-primary font-bold tracking-tight">{card.value}</div>
          {card.note && <div className="font-body-muted text-body-muted text-text-secondary mt-1">{card.note}</div>}
        </div>
      ))}
    </div>
  );
}
