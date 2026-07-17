"use client";

import { createContext, useContext, type ReactNode } from "react";

import {
  useDashboardProfileManager,
  type DashboardProfileManager,
} from "./manager";
import useDashboardProfileStore, {
  type DashboardProfileStore,
} from "./store";

type ContextValue = {
  store: DashboardProfileStore;
  manager: DashboardProfileManager;
};

const DashboardProfileContext = createContext<ContextValue | undefined>(
  undefined,
);

export const useDashboardProfileContext = () => {
  const context = useContext(DashboardProfileContext);
  if (!context) {
    throw new Error(
      "useDashboardProfileContext must be used within DashboardProfileProvider",
    );
  }
  return context;
};

export const DashboardProfileProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const store = useDashboardProfileStore();
  const manager = useDashboardProfileManager(store);

  return (
    <DashboardProfileContext.Provider value={{ store, manager }}>
      {children}
    </DashboardProfileContext.Provider>
  );
};
