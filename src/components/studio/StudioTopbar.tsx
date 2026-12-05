"use client";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useSession } from "@/lib/session";

export function StudioTopbar({ onToggleSidebar }: { onToggleSidebar?: () => void }) {
  const { user, signOut } = useSession();
  const name = user ? `${user.firstName} ${user.lastName}`.trim() || user.email : "";

  return (
    <header className="fixed top-0 left-0 lg:left-[280px] right-0 h-16 bg-surface-level-1/90 backdrop-blur-xl z-40 shadow-[0_1px_8px_rgba(0,0,0,0.5)] flex items-center justify-between px-3 sm:px-space-lg transition-all duration-300">
      <button
        aria-label="Toggle Studio navigation"
        className="lg:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-level-2 transition-colors cursor-pointer"
        onClick={onToggleSidebar}
        type="button"
      >
        <Icon className="text-[22px]" name="menu" />
      </button>
      <div className="flex items-center gap-space-sm ml-auto">
        <div className="flex-col text-right hidden sm:flex min-w-0">
          <span className="font-label-interactive text-label-interactive text-text-primary leading-tight truncate">{name}</span>
          <span className="font-label-code text-label-code text-text-muted truncate">{user?.email}</span>
        </div>
        <Button onClick={signOut} size="sm" variant="secondary">
          <Icon className="text-[18px]" name="logout" />
          Sign out
        </Button>
      </div>
    </header>
  );
}
