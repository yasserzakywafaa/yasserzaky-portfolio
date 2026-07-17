import type {
  AuthUser,
  ClientPaymentStatus,
  ClientSubscriptionPlan,
  ClientUserRole,
} from "@/src/lib/application/shared/authTypes";

export interface DashboardAdminUserState {
  isFetching: boolean;
  isUpdating: boolean;
  user: AuthUser | null;
  role: ClientUserRole;
  isPaidUser: boolean;
  projectsCount: number;
  subscriptionType: ClientSubscriptionPlan;
  maxProjectsAllowed: number;
  paymentStatus: ClientPaymentStatus;
  apiAccessAllowed: boolean;
}

export const getDashboardAdminUserInitialState =
  (): DashboardAdminUserState => ({
    isFetching: false,
    isUpdating: false,
    user: null,
    role: "user",
    isPaidUser: false,
    projectsCount: 0,
    subscriptionType: "Free",
    maxProjectsAllowed: 0,
    paymentStatus: "unpaid",
    apiAccessAllowed: false,
  });
