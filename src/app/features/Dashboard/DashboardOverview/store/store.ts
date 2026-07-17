"use client";

import { useState } from "react";

import { getInitialState, type DashboardOverviewState } from "./state";

export interface DashboardOverviewStore {
  state: DashboardOverviewState;
  setUsersCount: (count: number | null) => void;
  setIsLoading: (isLoading: boolean) => void;
}

const useDashboardOverviewStore = (): DashboardOverviewStore => {
  const [state, setState] = useState(getInitialState);

  return {
    state,
    setUsersCount: (usersCount) =>
      setState((prev) => ({ ...prev, usersCount })),
    setIsLoading: (isLoading) => setState((prev) => ({ ...prev, isLoading })),
  };
};

export default useDashboardOverviewStore;
