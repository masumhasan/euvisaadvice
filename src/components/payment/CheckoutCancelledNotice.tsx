import { Icon } from "@/components/ui/Icon";

/** Shown when Stripe sends the buyer back with ?checkout=cancelled; nothing was charged. */
export function CheckoutCancelledNotice() {
  return (
    <div className="max-w-[1440px] mx-auto px-gutter pt-space-md" role="status">
      <p className="flex items-center gap-2 rounded-lg bg-status-warning-bg text-status-warning px-space-md py-2 font-body-muted text-body-muted">
        <Icon className="text-[18px]" name="info" />
        Checkout was cancelled and you have not been charged. You can start again whenever you are ready.
      </p>
    </div>
  );
}
