import APP_CONSTANTS from "./app_constants";

export type ClientUserRole = "super_admin" | "admin" | "user";

export type ClientSubscriptionPlan =
  | "Free"
  | "Lite"
  | "Basic"
  | "Essential"
  | "Premium";

export type ClientPaymentStatus = "paid" | "unpaid" | "no_payment_required";

export interface AuthUserSubscription {
  id?: string;
  type: ClientSubscriptionPlan;
  startDate?: string | Date;
  endDate?: string | Date;
  maxProjectsAllowed: number;
  paymentStatus: ClientPaymentStatus;
  price?: {
    unit_amount?: number;
    currency?: string;
  } | null;
  api?: {
    apiAccessAllowed: boolean;
    apiKey?: string;
  };
}

export interface AuthUser {
  _id: string;
  userId: string;
  email: string;
  name: {
    givenName: string;
    familyName: string;
  };
  picture: string;
  role: ClientUserRole;
  status: string;
  reportsCount: number;
  isPaidUser: boolean;
  subscription: AuthUserSubscription;
  preferences?: {
    theme?: "light" | "dark";
    notifications?: boolean;
    languagePreference?: string;
  };
  phoneNumber?: string;
  phoneVerified?: boolean;
  verified?: boolean;
  provider?: "google" | "phone";
  gender?: string;
  createdAt?: string;
  lastLogin?: string;
}

export const hasAdminRights = (
  user: Pick<AuthUser, "role"> | null | undefined,
): boolean => user?.role === "admin" || user?.role === "super_admin";

/** Client-side hint that a session may exist (httpOnly cookies are not readable). */
export const hasStoredAuthHint = (): boolean => {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const authenticated = localStorage.getItem(
      APP_CONSTANTS.LOCAL_STORAGE.AUTHENTICATED,
    );
    const user = localStorage.getItem(APP_CONSTANTS.LOCAL_STORAGE.USER);
    return authenticated === "true" && !!user && user !== "null";
  } catch {
    return false;
  }
};

export const getStoredAuthUser = (): AuthUser | null => {
  if (!hasStoredAuthHint()) {
    return null;
  }

  try {
    return JSON.parse(
      localStorage.getItem(APP_CONSTANTS.LOCAL_STORAGE.USER) as string,
    ) as AuthUser;
  } catch {
    return null;
  }
};
