"use client";

import { useState } from "react";

import type {
  AuthUser,
  ClientPaymentStatus,
  ClientSubscriptionPlan,
  ClientUserRole,
} from "@/src/lib/application/shared/authTypes";
import {
  getDashboardAdminUserInitialState,
  type DashboardAdminUserState,
} from "./state";

export interface DashboardAdminUserStore {
  state: DashboardAdminUserState;
  setIsFetching: (isFetching: boolean) => void;
  setIsUpdating: (isUpdating: boolean) => void;
  setUser: (user: AuthUser | null) => void;
  setProjectsCount: (projectsCount: number) => void;
  setRole: (role: ClientUserRole) => void;
  setIsPaidUser: (isPaidUser: boolean) => void;
  setSubscriptionType: (subscriptionType: ClientSubscriptionPlan) => void;
  setMaxProjectsAllowed: (maxProjectsAllowed: number) => void;
  setPaymentStatus: (paymentStatus: ClientPaymentStatus) => void;
  setApiAccessAllowed: (apiAccessAllowed: boolean) => void;
  reset: () => void;
}

const useDashboardAdminUserStore = (): DashboardAdminUserStore => {
  const [state, setState] = useState(getDashboardAdminUserInitialState());

  return {
    state,
    setIsFetching: (isFetching) =>
      setState((prev) => ({ ...prev, isFetching })),
    setIsUpdating: (isUpdating) =>
      setState((prev) => ({ ...prev, isUpdating })),
    setUser: (user) =>
      setState((prev) => {
        if (!user) {
          return {
            ...prev,
            ...getDashboardAdminUserInitialState(),
            isFetching: prev.isFetching,
            isUpdating: prev.isUpdating,
          };
        }

        return {
          ...prev,
          user,
          role: user.role,
          isPaidUser: user.isPaidUser ?? false,
          projectsCount: user.reportsCount ?? 0,
          subscriptionType: user.subscription?.type ?? "Free",
          maxProjectsAllowed: user.subscription?.maxProjectsAllowed ?? 0,
          paymentStatus: user.subscription?.paymentStatus ?? "unpaid",
          apiAccessAllowed: user.subscription?.api?.apiAccessAllowed ?? false,
        };
      }),
    setProjectsCount: (projectsCount) =>
      setState((prev) => ({ ...prev, projectsCount })),
    setRole: (role) => setState((prev) => ({ ...prev, role })),
    setIsPaidUser: (isPaidUser) =>
      setState((prev) => ({ ...prev, isPaidUser })),
    setSubscriptionType: (subscriptionType) =>
      setState((prev) => ({ ...prev, subscriptionType })),
    setMaxProjectsAllowed: (maxProjectsAllowed) =>
      setState((prev) => ({ ...prev, maxProjectsAllowed })),
    setPaymentStatus: (paymentStatus) =>
      setState((prev) => ({ ...prev, paymentStatus })),
    setApiAccessAllowed: (apiAccessAllowed) =>
      setState((prev) => ({ ...prev, apiAccessAllowed })),
    reset: () => setState(getDashboardAdminUserInitialState()),
  };
};

export default useDashboardAdminUserStore;
