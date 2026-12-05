import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

interface Props {
  icon: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}

export function IconButton({ icon, label, onClick, disabled, danger }: Props) {
  return (
    <button
      aria-label={label}
      className={cn(
        "p-1.5 rounded text-text-muted transition-colors disabled:opacity-30 disabled:pointer-events-none",
        danger ? "hover:text-status-danger hover:bg-status-danger-bg" : "hover:text-text-primary hover:bg-surface-level-2",
      )}
      disabled={disabled}
      onClick={onClick}
      title={label}
      type="button"
    >
      <Icon className="text-[18px]" name={icon} />
    </button>
  );
}
