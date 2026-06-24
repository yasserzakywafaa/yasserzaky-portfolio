"use client";

import { ApplicationStore } from "./store";

export interface ApplicationManager {
  handleIsFetching: (isFetching: boolean) => void;
  handleToggleThemeMode: () => void;
}

export const useApplicationManager = (
  store: ApplicationStore,
): ApplicationManager => {
  const handleIsFetching = (isFetching: boolean) => {
    store.handleIsFetching(isFetching);
  };

  const handleToggleThemeMode = async () => {
    store.toggleThemeMode();
  };

  return {
    handleIsFetching,
    handleToggleThemeMode,
  };
};
