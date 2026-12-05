"use client";

import { ActiveTrackCard } from "@/components/dashboard/ActiveTrackCard";
import { CourseListPanel } from "@/components/dashboard/CourseListPanel";
import { StatCards } from "@/components/dashboard/StatCards";
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { useSession } from "@/lib/session";
import { useApi } from "@/lib/useApi";
import type { MyEnrollments } from "@/types/academy";

export default function MyLearningPage() {
  const { user } = useSession();
  const { data, error, loading, reload } = useApi<MyEnrollments>("/academy/me/enrollments");

  let body;
  if (error) {
    body = (
      <div className="py-space-2xl text-center space-y-space-sm">
        <p className="text-status-danger" role="alert">
          {error.message}
        </p>
        <Button onClick={reload} variant="secondary">
          Try again
        </Button>
      </div>
    );
  } else if (loading || !data) {
    body = <p className="py-space-2xl text-center text-text-secondary animate-pulse">Loading your library…</p>;
  } else if (data.courses.length === 0 && data.books.length === 0) {
    body = (
      <div className="py-space-2xl text-center space-y-space-sm">
        <p className="font-body-default text-text-secondary">You have not enrolled in anything yet.</p>
        <Button href={ROUTES.courses}>Browse courses</Button>
      </div>
    );
  } else {
    const active = data.courses.find((c) => c.progressPct >= 1 && c.progressPct <= 99) ?? data.courses[0];
    body = (
      <>
        <StatCards data={data} />
        {active && <ActiveTrackCard course={active} />}
        <CourseListPanel data={data} />
      </>
    );
  }

  return (
    <div className="w-full max-w-[1440px] mx-auto px-gutter py-space-xl text-on-surface">
      <WelcomeBanner firstName={user?.firstName ?? ""} />
      {body}
    </div>
  );
}
