import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";

export function WelcomeBanner({ firstName }: { firstName: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md mb-space-xl bg-surface-level-1 p-space-lg rounded-xl shadow-xl">
      <h1 className="font-headline-lg text-headline-lg text-text-primary tracking-tight">
        Welcome back{firstName ? `, ${firstName}` : ""}
      </h1>
      <div className="flex flex-wrap gap-space-xs">
        <Button href={ROUTES.orders} variant="ghost">
          <Icon className="text-[18px] text-primary" name="receipt_long" />
          <span>Orders</span>
        </Button>
        <Button href={ROUTES.account} variant="ghost">
          <Icon className="text-[18px] text-primary" name="manage_accounts" />
          <span>Account</span>
        </Button>
        <Button href={ROUTES.courses} variant="secondary">
          <Icon className="text-[18px] text-primary" name="travel_explore" />
          <span>Browse courses</span>
        </Button>
      </div>
    </div>
  );
}
