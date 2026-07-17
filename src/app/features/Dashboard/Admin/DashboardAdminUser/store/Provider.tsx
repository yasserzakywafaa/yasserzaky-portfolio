"use client";

import { createContext, useContext, type ReactNode } from "react";

import {
  useDashboardAdminUserManager,
  type DashboardAdminUserManager,
} from "./manager";
import useDashboardAdminUserStore, {
  type DashboardAdminUserStore,
} from "./store";

type ContextValue = {
  store: DashboardAdminUserStore;
  manager: DashboardAdminUserManager;
};

const DashboardAdminUserContext = createContext<ContextValue | undefined>(
  undefined,
);

export const useDashboardAdminUserContext = () => {
  const context = useContext(DashboardAdminUserContext);
  if (!context) {
    throw new Error(
      "useDashboardAdminUserContext must be used within DashboardAdminUserProvider",
    );
  }
  return context;
};

/** Safe for layout breadcrumbs when not on the user detail page. */
export const useOptionalDashboardAdminUserContext = () =>
  useContext(DashboardAdminUserContext);

export const DashboardAdminUserProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const store = useDashboardAdminUserStore();
  const manager = useDashboardAdminUserManager(store);

  return (
    <DashboardAdminUserContext.Provider value={{ store, manager }}>
      {children}
    </DashboardAdminUserContext.Provider>
  );
};
