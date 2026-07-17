import "server-only";

import { ObjectId } from "mongodb";

import {
  DBCollectionsEnum,
  deleteDocument,
  ensureDb,
  getUserById,
} from "@/src/lib/server/db/mongo";
import { UserRole, type User } from "@/src/lib/server/types/user";

export interface DeleteUserAccountOptions {
  blockAdminSelfDelete?: boolean;
}

export interface UserDeletionResult {
  deleted: {
    items: number;
  };
  warnings: string[];
}

const isAdminRole = (role: UserRole): boolean =>
  role === UserRole.admin || role === UserRole.super_admin;

export const deleteUserAccount = async (
  userId: string,
  options: DeleteUserAccountOptions = {},
): Promise<UserDeletionResult> => {
  if (!ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  const user = (await getUserById(userId)) as User | null;
  if (!user?._id) {
    throw new Error("User not found");
  }

  if (options.blockAdminSelfDelete && isAdminRole(user.role)) {
    throw new Error("Admin accounts cannot be deleted via self-service");
  }

  const userIdString = user._id.toString();
  const warnings: string[] = [];
  const db = await ensureDb();

  const itemsDeleteResult = await db
    .getCollection(DBCollectionsEnum.main_collection)
    .deleteMany({ userId: userIdString });

  const deleted = await deleteDocument(userIdString, DBCollectionsEnum.users);
  if (!deleted) {
    throw new Error("Failed to delete user account");
  }

  return {
    deleted: {
      items: itemsDeleteResult.deletedCount,
    },
    warnings,
  };
};
