"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import { useSession } from "@/lib/session";

interface Props {
  /** "admin" restricts to studio admins; omit for any signed-in user. */
  role?: "admin";
  children: ReactNode;
}

function Centered({ children }: { children: ReactNode }) {
  return <div className="min-h-[60vh] flex flex-col items-center justify-center gap-space-md px-gutter text-center">{children}</div>;
}

/**
 * Client-side route guard. The backend is the real gate (every call re-checks the token and role);
 * this only decides what to render: spinner while checking, sign-in redirect, or a clear refusal.
 */
export function RequireAuth({ role, children }: Props) {
  const { status, user } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "anon") router.replace(`${ROUTES.login}?next=${encodeURIComponent(pathname)}`);
  }, [status, router, pathname]);

  if (status !== "authed") {
    return (
      <Centered>
        <Icon className="text-primary text-[32px] animate-pulse" name="progress_activity" />
        <p className="font-body-muted text-body-muted text-text-secondary">Checking your session…</p>
      </Centered>
    );
  }

  if (role === "admin" && user?.role !== "admin") {
    return (
      <Centered>
        <Icon className="text-status-danger text-[40px]" name="lock" />
        <h1 className="font-headline-md text-headline-md text-text-primary">Studio access only</h1>
        <p className="font-body-muted text-body-muted text-text-secondary max-w-md">
          This area is for academy administrators. You are signed in as {user?.email}.
        </p>
        <Button href={ROUTES.myLearning}>Go to My Learning</Button>
      </Centered>
    );
  }

  return <>{children}</>;
}
