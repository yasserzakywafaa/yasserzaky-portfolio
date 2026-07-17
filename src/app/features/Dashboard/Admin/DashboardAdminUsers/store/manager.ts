"use client";

import axios from "@/src/lib/application/shared/axiosConfig";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import type { AuthUser } from "@/src/lib/application/shared/authTypes";
import { getAxiosError } from "@/src/lib/utils/getAxiosError";
import { Notify, ToastTypes } from "@/src/components/Notification/Notification";

import type { DashboardAdminUsersStore } from "./store";
import type { PagingInfo } from "./state";

export interface DashboardAdminUsersManager {
  setUp: () => Promise<void>;
  handleGetUsersByPage: (
    pageNumber?: number,
    pageSize?: number,
  ) => Promise<void>;
  handleBlockUser: (userId: string) => Promise<void>;
  handleUnblockUser: (userId: string) => Promise<void>;
  handleDeleteUser: (userId: string) => Promise<void>;
}

export const useDashboardAdminUsersManager = (
  store: DashboardAdminUsersStore,
): DashboardAdminUsersManager => {
  const handleGetUsersByPage = async (
    pageNumber = 1,
    pageSize = 10,
  ): Promise<void> => {
    store.setIsFetching(true);
    try {
      const { data } = await axios.get<{
        results: AuthUser[];
        paging: PagingInfo;
      }>(END_POINTS.DASHBOARD.ADMIN.USERS, {
        params: { pageNumber, pageSize },
      });

      store.setUsers(data.results);
      store.setPaging({
        pageNumber: data.paging.pageNumber,
        pageSize,
        totalCount: data.paging.totalCount,
        totalPagesCount: data.paging.totalPagesCount,
      });
    } catch (error) {
      getAxiosError(error);
    } finally {
      store.setIsFetching(false);
    }
  };

  const setUp = async () => {
    await handleGetUsersByPage();
  };

  const handleBlockUser = async (userId: string) => {
    try {
      await axios.post(END_POINTS.DASHBOARD.ADMIN.BLOCK_USER(userId));
      Notify({ content: "User blocked successfully", type: ToastTypes.Success });
      await handleGetUsersByPage(
        store.state.paging.pageNumber,
        store.state.paging.pageSize,
      );
    } catch (error) {
      getAxiosError(error);
    }
  };

  const handleUnblockUser = async (userId: string) => {
    try {
      await axios.post(END_POINTS.DASHBOARD.ADMIN.UNBLOCK_USER(userId));
      Notify({
        content: "User unblocked successfully",
        type: ToastTypes.Success,
      });
      await handleGetUsersByPage(
        store.state.paging.pageNumber,
        store.state.paging.pageSize,
      );
    } catch (error) {
      getAxiosError(error);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      await axios.delete(END_POINTS.DASHBOARD.ADMIN.USER_BY_ID(userId));
      Notify({ content: "User deleted successfully", type: ToastTypes.Success });
      await handleGetUsersByPage(1, store.state.paging.pageSize);
    } catch (error) {
      getAxiosError(error);
    }
  };

  return {
    setUp,
    handleGetUsersByPage,
    handleBlockUser,
    handleUnblockUser,
    handleDeleteUser,
  };
};
