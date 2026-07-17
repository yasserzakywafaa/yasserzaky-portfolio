export interface DashboardProfileState {
  isFetching: boolean;
  isDeletingAccount: boolean;
  itemsCount: number;
}

export const getDashboardProfileInitialState = (): DashboardProfileState => ({
  isFetching: false,
  isDeletingAccount: false,
  itemsCount: 0,
});
