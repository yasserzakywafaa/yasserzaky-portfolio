"use client";

import { useState } from "react";

import {
  getDashboardAdminUsersInitialState,
  type DashboardAdminUsersState,
  type PagingInfo,
} from "./state";
import type { AuthUser } from "@/src/lib/application/shared/authTypes";

export interface DashboardAdminUsersStore {
  state: DashboardAdminUsersState;
  setIsFetching: (isFetching: boolean) => void;
  setUsers: (users: AuthUser[]) => void;
  setPaging: (paging: PagingInfo) => void;
}

const useDashboardAdminUsersStore = (): DashboardAdminUsersStore => {
  const [state, setState] = useState(getDashboardAdminUsersInitialState());

  return {
    state,
    setIsFetching: (isFetching) =>
      setState((prev) => ({ ...prev, isFetching })),
    setUsers: (users) => setState((prev) => ({ ...prev, users })),
    setPaging: (paging) => setState((prev) => ({ ...prev, paging })),
  };
};

export default useDashboardAdminUsersStore;
