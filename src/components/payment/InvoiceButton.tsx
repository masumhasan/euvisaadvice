"use client";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useAction } from "@/components/studio/common/useAction";
import { api } from "@/lib/api";

/** Fetches the Stripe-hosted PDF invoice link on click (it is signed, so it is never stored in the page). */
export function InvoiceButton({ orderId }: { orderId: string }) {
  const { run, busy, error } = useAction();

  async function open() {
    const res = await run(() => api<{ url: string }>(`/academy/me/orders/${orderId}/invoice`));
    if (res && !window.open(res.url, "_blank", "noopener")) window.location.assign(res.url); // popup blocked
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button disabled={busy} onClick={() => void open()} size="sm" variant="secondary">
        <Icon className="text-[16px]" name="receipt_long" />
        <span>{busy ? "Opening…" : "Invoice"}</span>
      </Button>
      {error && (
        <p className="text-xs text-status-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
