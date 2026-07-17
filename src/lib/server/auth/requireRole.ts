import "server-only";

import { AuthError } from "./requireUser";
import { ADMIN_ROLES, type User, type UserRole } from "../types/user";

export const requireRole = (
  user: User,
  allowedRoles: UserRole[] = ADMIN_ROLES,
): void => {
  if (!allowedRoles.includes(user.role)) {
    throw new AuthError("Insufficient permissions", 403);
  }
};

export const isSelfOrAdmin = (actor: User, targetUserId: string): boolean => {
  const actorId = actor._id?.toString() ?? "";
  return actorId === targetUserId || ADMIN_ROLES.includes(actor.role);
};
