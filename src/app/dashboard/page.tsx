"use client";

import DashboardOverview from "@/src/app/features/Dashboard/DashboardOverview/DashboardOverview";
import { DashboardOverviewProvider } from "@/src/app/features/Dashboard/DashboardOverview/store/Provider";

export default function DashboardPage() {
  return (
    <DashboardOverviewProvider>
      <DashboardOverview />
    </DashboardOverviewProvider>
  );
}
