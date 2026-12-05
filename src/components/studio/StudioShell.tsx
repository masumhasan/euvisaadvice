"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { StudioSidebar } from "./StudioSidebar";
import { StudioTopbar } from "./StudioTopbar";

/** Admin chrome: responsive left sidebar/drawer, fixed topbar, scrolling content. */
export function StudioShell({ children }: { children: ReactNode }) {
  // The drawer is open only for the path it was opened on, so navigating closes it without an effect.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const pathname = usePathname();
  const mobileOpen = openAt === pathname;

  // Lock body scroll on mobile when drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [mobileOpen]);

  return (
    <>
      <StudioSidebar mobileOpen={mobileOpen} onClose={() => setOpenAt(null)} />
      <div className="pl-0 lg:pl-[280px] min-h-screen flex flex-col transition-all duration-300">
        <StudioTopbar onToggleSidebar={() => setOpenAt(mobileOpen ? null : pathname)} />
        <main className="w-full pt-16 bg-surface-base flex-1 overflow-x-hidden">{children}</main>
      </div>
    </>
  );
}
