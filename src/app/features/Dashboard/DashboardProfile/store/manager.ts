"use client";

import { DELETE_ACCOUNT_CONFIRMATION_PHRASE } from "@yasserzakywafaa/client-core";
import axios from "@/src/lib/application/shared/axiosConfig";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import type { AuthUser } from "@/src/lib/application/shared/authTypes";
import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { getAxiosError } from "@/src/lib/utils/getAxiosError";
import { Notify, ToastTypes } from "@/src/components/Notification/Notification";
import { useApplicationContext } from "@/src/lib/application/store/Provider";

import type { DashboardProfileStore } from "./store";

export interface DashboardProfileManager {
  handleIsFetching: (isFetching: boolean) => void;
  setUp: () => Promise<void>;
  handleUpdateUserInfo: (
    userInfoToUpdate: Partial<AuthUser>,
  ) => Promise<void>;
  handleDeleteAccount: (confirmationPhrase: string) => Promise<boolean>;
}

export const useDashboardProfileManager = (
  store: DashboardProfileStore,
): DashboardProfileManager => {
  const {
    store: {
      state: { auth },
    },
    manager: { handleSetAuthInfo, handleToggleThemeMode },
  } = useApplicationContext();

  const handleIsFetching = (isFetching: boolean): void => {
    store.setIsFetching(isFetching);
  };

  const setUp = async (): Promise<void> => {
    try {
      handleIsFetching(true);
      const { data } = await axios.get<{
        user: AuthUser;
        itemsCount: number;
      }>(END_POINTS.DASHBOARD.PROFILE, { withCredentials: true });

      store.setItemsCount(data.itemsCount);
      handleSetAuthInfo({
        isAuthenticated: true,
        user: data.user,
      });
    } catch (error) {
      getAxiosError(error);
    } finally {
      handleIsFetching(false);
    }
  };

  const handleUpdateUserInfo = async (
    userInfoToUpdate: Partial<AuthUser>,
  ): Promise<void> => {
    if (!auth.user) return;

    try {
      handleIsFetching(true);
      const { data } = await axios.post<{ user: AuthUser }>(
        END_POINTS.AUTH.UPDATE_USER_INFO,
        userInfoToUpdate,
        { withCredentials: true },
      );

      const nextTheme = data.user.preferences?.theme;
      const currentTheme = auth.user.preferences?.theme;
      if (nextTheme && nextTheme !== currentTheme) {
        await handleToggleThemeMode();
      }

      handleSetAuthInfo({
        isAuthenticated: true,
        user: data.user,
      });
    } catch (error) {
      getAxiosError(error);
    } finally {
      handleIsFetching(false);
    }
  };

  const handleDeleteAccount = async (
    confirmationPhrase: string,
  ): Promise<boolean> => {
    if (!auth.user) return false;

    if (confirmationPhrase.trim() !== DELETE_ACCOUNT_CONFIRMATION_PHRASE) {
      Notify({
        type: ToastTypes.Error,
        content: `Please type "${DELETE_ACCOUNT_CONFIRMATION_PHRASE}" to confirm`,
      });
      return false;
    }

    try {
      store.setIsDeletingAccount(true);

      await axios.delete(END_POINTS.AUTH.DELETE_ACCOUNT, {
        data: { confirmationPhrase },
        withCredentials: true,
      });

      const { USER, AUTHENTICATED } = APP_CONSTANTS.LOCAL_STORAGE;
      localStorage.setItem(USER, "null");
      localStorage.setItem(AUTHENTICATED, "false");

      handleSetAuthInfo({
        isAuthenticated: false,
        user: null,
      });

      Notify({
        type: ToastTypes.Success,
        content: "Your account has been deleted",
      });

      return true;
    } catch (error) {
      getAxiosError(error);
      return false;
    } finally {
      store.setIsDeletingAccount(false);
    }
  };

  return {
    handleIsFetching,
    setUp,
    handleUpdateUserInfo,
    handleDeleteAccount,
  };
};
