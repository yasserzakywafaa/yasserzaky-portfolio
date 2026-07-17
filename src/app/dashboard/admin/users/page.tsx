"use client";

import DashboardAdminUsers from "@/src/app/features/Dashboard/Admin/DashboardAdminUsers/DashboardAdminUsers";
import { DashboardAdminUsersProvider } from "@/src/app/features/Dashboard/Admin/DashboardAdminUsers/store/Provider";

export default function AdminUsersPage() {
  return (
    <DashboardAdminUsersProvider>
      <DashboardAdminUsers />
    </DashboardAdminUsersProvider>
  );
}
