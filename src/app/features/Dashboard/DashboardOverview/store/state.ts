"use client";

export interface DashboardOverviewState {
  usersCount: number | null;
  isLoading: boolean;
}

export const getInitialState = (): DashboardOverviewState => ({
  usersCount: null,
  isLoading: false,
});
