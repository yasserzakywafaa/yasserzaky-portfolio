"use client";

import { createContext, useContext, type ReactNode } from "react";

import {
  useDashboardAdminUsersManager,
  type DashboardAdminUsersManager,
} from "./manager";
import useDashboardAdminUsersStore, {
  type DashboardAdminUsersStore,
} from "./store";

type ContextValue = {
  store: DashboardAdminUsersStore;
  manager: DashboardAdminUsersManager;
};

const DashboardAdminUsersContext = createContext<ContextValue | undefined>(
  undefined,
);

export const useDashboardAdminUsersContext = () => {
  const context = useContext(DashboardAdminUsersContext);
  if (!context) {
    throw new Error(
      "useDashboardAdminUsersContext must be used within DashboardAdminUsersProvider",
    );
  }
  return context;
};

export const DashboardAdminUsersProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const store = useDashboardAdminUsersStore();
  const manager = useDashboardAdminUsersManager(store);

  return (
    <DashboardAdminUsersContext.Provider value={{ store, manager }}>
      {children}
    </DashboardAdminUsersContext.Provider>
  );
};
