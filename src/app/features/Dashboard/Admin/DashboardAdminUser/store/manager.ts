"use client";

import axios from "@/src/lib/application/shared/axiosConfig";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import type { AuthUser } from "@/src/lib/application/shared/authTypes";
import { getAxiosError } from "@/src/lib/utils/getAxiosError";
import { Notify, ToastTypes } from "@/src/components/Notification/Notification";

import type { DashboardAdminUserStore } from "./store";

export interface DashboardAdminUserManager {
  setUp: (userId: string) => Promise<void>;
  handleUpdateUserProfile: () => Promise<void>;
  hasChanges: () => boolean;
  clear: () => void;
}

export const useDashboardAdminUserManager = (
  store: DashboardAdminUserStore,
): DashboardAdminUserManager => {
  const setUp = async (userId: string) => {
    store.setIsFetching(true);
    try {
      const { data } = await axios.get<{
        user: AuthUser;
        projectsCount: number;
      }>(END_POINTS.DASHBOARD.ADMIN.USER_BY_ID(userId));
      store.setUser(data.user);
      if (typeof data.projectsCount === "number") {
        store.setProjectsCount(data.projectsCount);
      }
    } catch (error) {
      getAxiosError(error);
      store.setUser(null);
      store.setProjectsCount(0);
    } finally {
      store.setIsFetching(false);
    }
  };

  const hasChanges = () => {
    const {
      user,
      role,
      isPaidUser,
      projectsCount,
      subscriptionType,
      maxProjectsAllowed,
      paymentStatus,
      apiAccessAllowed,
    } = store.state;

    if (!user) return false;

    const roleChanged = role !== user.role;
    const isPaidUserChanged = isPaidUser !== (user.isPaidUser ?? false);
    const projectsCountChanged = projectsCount !== (user.reportsCount ?? 0);

    const subscription = user.subscription;
    const subscriptionChanged =
      subscriptionType !== (subscription?.type ?? "Free") ||
      maxProjectsAllowed !== (subscription?.maxProjectsAllowed ?? 0) ||
      paymentStatus !== (subscription?.paymentStatus ?? "unpaid") ||
      apiAccessAllowed !== (subscription?.api?.apiAccessAllowed ?? false);

    return (
      roleChanged ||
      isPaidUserChanged ||
      projectsCountChanged ||
      subscriptionChanged
    );
  };

  const handleUpdateUserProfile = async () => {
    const {
      user,
      role,
      isPaidUser,
      projectsCount,
      subscriptionType,
      maxProjectsAllowed,
      paymentStatus,
      apiAccessAllowed,
    } = store.state;

    if (!user || !hasChanges()) return;

    store.setIsUpdating(true);
    try {
      const updates: {
        role?: AuthUser["role"];
        isPaidUser?: boolean;
        projectsCount?: number;
        subscription?: {
          type?: string;
          maxProjectsAllowed?: number;
          paymentStatus?: string;
          api?: { apiAccessAllowed?: boolean };
        };
      } = {};

      if (role !== user.role) updates.role = role;
      if (isPaidUser !== (user.isPaidUser ?? false)) {
        updates.isPaidUser = isPaidUser;
      }
      if (projectsCount !== (user.reportsCount ?? 0)) {
        updates.projectsCount = projectsCount;
      }

      const subscriptionUpdates: NonNullable<typeof updates.subscription> = {};
      const subscription = user.subscription;

      if (subscriptionType !== (subscription?.type ?? "Free")) {
        subscriptionUpdates.type = subscriptionType;
      }
      if (maxProjectsAllowed !== (subscription?.maxProjectsAllowed ?? 0)) {
        subscriptionUpdates.maxProjectsAllowed = maxProjectsAllowed;
      }
      if (paymentStatus !== (subscription?.paymentStatus ?? "unpaid")) {
        subscriptionUpdates.paymentStatus = paymentStatus;
      }
      if (apiAccessAllowed !== (subscription?.api?.apiAccessAllowed ?? false)) {
        subscriptionUpdates.api = { apiAccessAllowed };
      }

      if (Object.keys(subscriptionUpdates).length > 0) {
        updates.subscription = subscriptionUpdates;
      }

      const { data } = await axios.patch<{ user: AuthUser }>(
        END_POINTS.DASHBOARD.ADMIN.USER_BY_ID(user._id),
        updates,
      );
      store.setUser(data.user);
      Notify({
        content: "User profile updated successfully",
        type: ToastTypes.Success,
      });
    } catch (error) {
      getAxiosError(error);
    } finally {
      store.setIsUpdating(false);
    }
  };

  const clear = () => {
    store.reset();
  };

  return { setUp, handleUpdateUserProfile, hasChanges, clear };
};
