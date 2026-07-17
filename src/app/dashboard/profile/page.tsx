"use client";

import DashboardProfile from "@/src/app/features/Dashboard/DashboardProfile/DashboardProfile";
import { DashboardProfileProvider } from "@/src/app/features/Dashboard/DashboardProfile/store/Provider";

export default function DashboardProfilePage() {
  return (
    <DashboardProfileProvider>
      <DashboardProfile />
    </DashboardProfileProvider>
  );
}
