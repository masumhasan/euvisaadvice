"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import { useSession } from "@/lib/session";

/** Right side of the navbar: sign-in buttons for visitors; name, studio link and sign-out when signed in. */
export function UserMenu() {
  const { status, user, signOut } = useSession();
  const router = useRouter();

  if (status === "loading") return <span className="w-24 h-8" aria-hidden="true" />;

  if (!user) {
    return (
      <div className="flex items-center gap-space-xs">
        <Button href={ROUTES.login} size="sm" variant="secondary">
          Sign in
        </Button>
        <Button className="hidden sm:inline-flex" href={ROUTES.register} size="sm">
          Register
        </Button>
      </div>
    );
  }

  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  return (
    <div className="flex items-center gap-space-sm">
      {user.role === "admin" && (
        <Link className="hidden sm:inline-flex items-center gap-1 font-label-interactive text-label-interactive text-text-secondary hover:text-primary" href={ROUTES.studio.dashboard}>
          <Icon className="text-[18px]" name="dashboard" />
          Studio
        </Link>
      )}
      <Link aria-label={`${user.firstName} ${user.lastName}: My Learning`} className="flex items-center" href={ROUTES.myLearning} title={user.email}>
        <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center ring-1 ring-gold-hairline-bright font-label-interactive text-[0.75rem]">
          {initials}
        </span>
      </Link>
      <button
        className="font-label-interactive text-label-interactive text-text-secondary hover:text-primary transition-colors cursor-pointer"
        onClick={() => {
          signOut();
          router.push(ROUTES.courses);
        }}
        type="button"
      >
        Sign out
      </button>
    </div>
  );
}
