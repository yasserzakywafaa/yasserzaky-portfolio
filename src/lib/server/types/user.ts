import type { ObjectId } from "mongodb";

export interface UserName {
  givenName: string;
  familyName: string;
}

export enum UserStatus {
  active = "active",
  inactive = "inactive",
  suspended = "suspended",
  banned = "banned",
}

export enum UserRole {
  super_admin = "super_admin",
  admin = "admin",
  user = "user",
}

export enum AuthProviderEnum {
  google = "google",
  phone = "phone",
}

export enum SubscriptionPlanEnum {
  Free = "Free",
  Lite = "Lite",
  Basic = "Basic",
  Essential = "Essential",
  Premium = "Premium",
}

export type PaymentStatus = "paid" | "unpaid" | "no_payment_required";

export interface UserSubscriptionApi {
  apiAccessAllowed: boolean;
  apiKey: string;
}

export interface UserSubscriptionPrice {
  unit_amount?: number;
  currency?: string;
}

export interface UserSubscription {
  id?: string;
  type: SubscriptionPlanEnum;
  startDate?: Date | string;
  endDate?: Date | string;
  maxProjectsAllowed: number;
  paymentStatus: PaymentStatus;
  price?: UserSubscriptionPrice | null;
  api?: UserSubscriptionApi;
}

export interface UserPreferences {
  theme: "light" | "dark";
  notifications: boolean;
  languagePreference?: string;
}

export interface User {
  _id?: ObjectId;
  userId: string;
  email: string;
  name: UserName;
  picture: string;
  createdAt: Date;
  lastLogin: Date;
  status: UserStatus;
  role: UserRole;
  reportsCount: number;
  isPaidUser: boolean;
  subscription: UserSubscription;
  preferences?: UserPreferences;
  phoneNumber?: string;
  phoneVerified?: boolean;
  verified?: boolean;
  provider?: AuthProviderEnum;
  gender?: string;
}

export const getDefaultSubscription = (): UserSubscription => ({
  id: undefined,
  type: SubscriptionPlanEnum.Free,
  startDate: new Date(),
  endDate: new Date(),
  maxProjectsAllowed: 0,
  paymentStatus: "unpaid",
  price: undefined,
  api: {
    apiAccessAllowed: false,
    apiKey: "",
  },
});

export const getInitialUserData = (): Omit<User, "_id"> => ({
  userId: "",
  email: "",
  name: {
    givenName: "",
    familyName: "",
  },
  picture: "",
  createdAt: new Date(),
  lastLogin: new Date(),
  status: UserStatus.active,
  role: UserRole.user,
  reportsCount: 0,
  isPaidUser: false,
  subscription: getDefaultSubscription(),
  preferences: {
    theme: "dark",
    notifications: false,
    languagePreference: "en",
  },
  phoneVerified: false,
  verified: false,
});

export const ADMIN_ROLES: UserRole[] = [
  UserRole.super_admin,
  UserRole.admin,
];

export const hasAdminRights = (
  user: Pick<User, "role"> | null | undefined,
): boolean => !!user && ADMIN_ROLES.includes(user.role);

export const normalizeUserSubscription = (
  subscription?: Partial<UserSubscription> | null,
): UserSubscription => {
  const defaults = getDefaultSubscription();
  return {
    ...defaults,
    ...subscription,
    type: (subscription?.type as SubscriptionPlanEnum) || defaults.type,
    maxProjectsAllowed:
      subscription?.maxProjectsAllowed ?? defaults.maxProjectsAllowed,
    paymentStatus: subscription?.paymentStatus || defaults.paymentStatus,
    api: {
      ...defaults.api!,
      ...subscription?.api,
    },
  };
};

export const sanitizeUserForResponse = (user: User) => ({
  _id: user._id?.toString() ?? "",
  userId: user.userId,
  email: user.email,
  name: user.name,
  picture: user.picture,
  role: user.role,
  status: user.status,
  reportsCount: user.reportsCount ?? 0,
  isPaidUser: user.isPaidUser ?? false,
  subscription: normalizeUserSubscription(user.subscription),
  preferences: user.preferences,
  phoneNumber: user.phoneNumber,
  phoneVerified: user.phoneVerified,
  verified: user.verified,
  provider: user.provider,
  gender: user.gender,
  createdAt: user.createdAt,
  lastLogin: user.lastLogin,
});
