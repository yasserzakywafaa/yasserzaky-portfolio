"use client";

import { createContext, useContext, type ReactNode } from "react";

import {
  useDashboardOverviewManager,
  type DashboardOverviewManager,
} from "./manager";
import useDashboardOverviewStore, {
  type DashboardOverviewStore,
} from "./store";

type ContextValue = {
  store: DashboardOverviewStore;
  manager: DashboardOverviewManager;
};

const DashboardOverviewContext = createContext<ContextValue | undefined>(
  undefined,
);

export const useDashboardOverviewContext = () => {
  const context = useContext(DashboardOverviewContext);
  if (!context) {
    throw new Error(
      "useDashboardOverviewContext must be used within DashboardOverviewProvider",
    );
  }
  return context;
};

export const DashboardOverviewProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const store = useDashboardOverviewStore();
  const manager = useDashboardOverviewManager(store);

  return (
    <DashboardOverviewContext.Provider value={{ store, manager }}>
      {children}
    </DashboardOverviewContext.Provider>
  );
};
