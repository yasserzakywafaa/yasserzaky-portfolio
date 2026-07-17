"use client";

import { useState } from "react";

import {
  getDashboardProfileInitialState,
  type DashboardProfileState,
} from "./state";

export interface DashboardProfileStore {
  state: DashboardProfileState;
  setIsFetching: (isFetching: boolean) => void;
  setIsDeletingAccount: (isDeletingAccount: boolean) => void;
  setItemsCount: (itemsCount: number) => void;
}

const useDashboardProfileStore = (): DashboardProfileStore => {
  const [state, setState] = useState<DashboardProfileState>(
    getDashboardProfileInitialState(),
  );

  const setIsFetching = (isFetching: boolean) => {
    setState((prev) => ({ ...prev, isFetching }));
  };

  const setIsDeletingAccount = (isDeletingAccount: boolean) => {
    setState((prev) => ({ ...prev, isDeletingAccount }));
  };

  const setItemsCount = (itemsCount: number) => {
    setState((prev) => ({ ...prev, itemsCount }));
  };

  return {
    state,
    setIsFetching,
    setIsDeletingAccount,
    setItemsCount,
  };
};

export default useDashboardProfileStore;
