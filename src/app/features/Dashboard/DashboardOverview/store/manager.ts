"use client";

import axios from "@/src/lib/application/shared/axiosConfig";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { getAxiosError } from "@/src/lib/utils/getAxiosError";
import { hasAdminRights } from "@/src/lib/application/shared/authTypes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useCallback } from "react";
import type { DashboardOverviewStore } from "./store";

export interface DashboardOverviewManager {
  setUp: () => Promise<void>;
}

export const useDashboardOverviewManager = (
  store: DashboardOverviewStore,
): DashboardOverviewManager => {
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();

  const setUp = useCallback(async () => {
    if (!hasAdminRights(auth.user)) {
      if (store.state.usersCount !== null) {
        store.setUsersCount(null);
      }
      return;
    }

    try {
      store.setIsLoading(true);
      const { data } = await axios.get<{ count: number }>(
        END_POINTS.DASHBOARD.USERS_COUNT,
      );
      store.setUsersCount(data.count);
    } catch (error) {
      getAxiosError(error);
      store.setUsersCount(null);
    } finally {
      store.setIsLoading(false);
    }
  }, [auth.user, store]);

  return { setUp };
};
