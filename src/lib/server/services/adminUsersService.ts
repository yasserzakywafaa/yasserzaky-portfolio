import "server-only";

import { randomUUID } from "crypto";

import {
  createDocument,
  countDocuments,
  DBCollectionsEnum,
  deleteDocument,
  getPaginatedDocuments,
  getUserByEmail,
  getUserById,
  updateUserInDb,
} from "@/src/lib/server/db/mongo";
import {
  getInitialUserData,
  normalizeUserSubscription,
  sanitizeUserForResponse,
  UserRole,
  UserStatus,
  type PaymentStatus,
  type SubscriptionPlanEnum,
  type User,
  type UserSubscription,
} from "@/src/lib/server/types/user";

export type AdminUserUpdateInput = {
  role?: UserRole;
  status?: UserStatus;
  name?: User["name"];
  isPaidUser?: boolean;
  reportsCount?: number;
  projectsCount?: number;
  subscription?: Partial<
    Pick<
      UserSubscription,
      "type" | "maxProjectsAllowed" | "paymentStatus"
    > & {
      api?: {
        apiAccessAllowed?: boolean;
      };
    }
  >;
};

export const listUsersPaginated = async (
  pageNumber: number,
  pageSize: number,
) => {
  const { results, paging } = await getPaginatedDocuments<User>(
    {},
    DBCollectionsEnum.users,
    { pageNumber, pageSize },
    { sort: { createdAt: -1 } },
  );

  return {
    results: results.map((user) => sanitizeUserForResponse(user as User)),
    paging,
  };
};

export const createAdminUser = async (input: {
  firstName: string;
  lastName?: string;
  email: string;
  role?: UserRole;
}) => {
  const email = input.email.trim().toLowerCase();
  const existing = await getUserByEmail(email);

  if (existing) {
    throw new Error("A user with this email already exists");
  }

  const newUser: User = {
    ...getInitialUserData(),
    userId: `admin-${randomUUID()}`,
    email,
    name: {
      givenName: input.firstName.trim(),
      familyName: input.lastName?.trim() || "",
    },
    role: input.role ?? UserRole.user,
    verified: true,
  };

  const id = await createDocument(
    newUser as never,
    DBCollectionsEnum.users,
  );

  return sanitizeUserForResponse({
    ...newUser,
    _id: id as User["_id"],
  });
};

export const getAdminUserById = async (userId: string) => {
  const user = await getUserById(userId);
  if (!user) {
    return null;
  }

  const id = user._id?.toString() ?? userId;
  const projectsCount = await countDocuments(
    {
      $or: [{ userId: id }, { userId: user.userId }],
    } as never,
    DBCollectionsEnum.main_collection,
  );

  return {
    user: sanitizeUserForResponse(user),
    projectsCount,
  };
};

export const updateAdminUser = async (
  userId: string,
  updates: AdminUserUpdateInput,
) => {
  const existing = await getUserById(userId);
  if (!existing) {
    return null;
  }

  const payload: Partial<User> = {};

  if (updates.role !== undefined) payload.role = updates.role;
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.isPaidUser !== undefined) payload.isPaidUser = updates.isPaidUser;

  const reportsCount = updates.reportsCount ?? updates.projectsCount;
  if (reportsCount !== undefined) payload.reportsCount = reportsCount;

  if (updates.subscription) {
    const current = normalizeUserSubscription(existing.subscription);
    payload.subscription = normalizeUserSubscription({
      ...current,
      ...(updates.subscription.type
        ? { type: updates.subscription.type as SubscriptionPlanEnum }
        : {}),
      ...(updates.subscription.maxProjectsAllowed !== undefined
        ? { maxProjectsAllowed: updates.subscription.maxProjectsAllowed }
        : {}),
      ...(updates.subscription.paymentStatus
        ? {
            paymentStatus: updates.subscription
              .paymentStatus as PaymentStatus,
          }
        : {}),
      api: {
        ...current.api!,
        ...(updates.subscription.api?.apiAccessAllowed !== undefined
          ? {
              apiAccessAllowed: updates.subscription.api.apiAccessAllowed,
            }
          : {}),
      },
    });
  }

  const updated = (await updateUserInDb(userId, payload)) as User | null;
  if (!updated) {
    return null;
  }
  return sanitizeUserForResponse(updated);
};

export const blockUser = async (userId: string) =>
  updateAdminUser(userId, { status: UserStatus.suspended });

export const unblockUser = async (userId: string) =>
  updateAdminUser(userId, { status: UserStatus.active });

export const deleteAdminUser = async (userId: string) => {
  const user = await getUserById(userId);
  if (!user) {
    throw new Error("User not found");
  }
  if (user.role === UserRole.admin || user.role === UserRole.super_admin) {
    throw new Error("Admin accounts cannot be deleted from this panel");
  }
  const deleted = await deleteDocument(userId, DBCollectionsEnum.users);
  if (!deleted) {
    throw new Error("Failed to delete user");
  }
  return true;
};
