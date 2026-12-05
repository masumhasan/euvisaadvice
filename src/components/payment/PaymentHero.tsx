import { Icon } from "@/components/ui/Icon";

interface Props {
  icon: string;
  tone: "success" | "pending" | "danger";
  title: string;
  text: string;
}

const TONES = {
  success: "bg-status-success-bg border-status-success/30 text-status-success",
  pending: "bg-gold-subtle-fill border-gold-hairline text-primary",
  danger: "bg-surface-level-2 border-status-danger/40 text-status-danger",
} as const;

export function PaymentHero({ icon, tone, title, text }: Props) {
  return (
    <div className="relative z-10 text-center flex flex-col items-center py-space-2xl">
      <div className={`w-20 h-20 rounded-full border flex items-center justify-center mb-space-md ${TONES[tone]}`}>
        <Icon className={`text-[40px] ${tone === "pending" ? "animate-pulse" : ""}`} filled name={icon} />
      </div>
      <h1 className="font-headline-lg text-headline-lg text-text-primary tracking-tight mb-space-xs">{title}</h1>
      <p className="font-body-default text-body-default text-text-secondary max-w-xl">{text}</p>
    </div>
  );
}
