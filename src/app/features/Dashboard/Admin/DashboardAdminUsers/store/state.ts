import type { AuthUser } from "@/src/lib/application/shared/authTypes";

export interface PagingInfo {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPagesCount?: number;
}

export interface DashboardAdminUsersState {
  isFetching: boolean;
  users: AuthUser[];
  paging: PagingInfo;
}

export const getDashboardAdminUsersInitialState =
  (): DashboardAdminUsersState => ({
    isFetching: false,
    users: [],
    paging: {
      pageNumber: 1,
      pageSize: 10,
      totalCount: 0,
    },
  });
