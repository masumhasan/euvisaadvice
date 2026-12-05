"use client";

import { useAdmin } from "@/lib/studio";
import type { Dashboard } from "@/types/academy";
import { ErrorState, Loading } from "../common/AsyncState";
import { KpiCards } from "./KpiCards";
import { RecentOrders } from "./RecentOrders";
import { RevenueChart } from "./RevenueChart";
import { TopCourses } from "./TopCourses";

export function DashboardView() {
  const { data, error, loading, reload } = useAdmin<Dashboard>("/dashboard");
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data || loading) return <Loading label="Loading dashboard…" />;
  return (
    <div className="space-y-space-xl">
      <KpiCards data={data} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        <RevenueChart data={data} />
        <TopCourses data={data} />
      </div>
      <RecentOrders data={data} />
    </div>
  );
}
