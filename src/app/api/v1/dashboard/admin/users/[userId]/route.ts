import { NextRequest } from "next/server";
import { z } from "zod";

import { AuthError } from "@/src/lib/server/auth/requireUser";
import { requireRole } from "@/src/lib/server/auth/requireRole";
import { requireUser } from "@/src/lib/server/auth/requireUser";
import { jsonError, jsonOk } from "@/src/lib/server/http/responses";
import {
  deleteAdminUser,
  getAdminUserById,
  updateAdminUser,
} from "@/src/lib/server/services/adminUsersService";
import {
  SubscriptionPlanEnum,
  UserRole,
  UserStatus,
} from "@/src/lib/server/types/user";

export const runtime = "nodejs";

const patchSchema = z.object({
  role: z.nativeEnum(UserRole).optional(),
  status: z.nativeEnum(UserStatus).optional(),
  isPaidUser: z.boolean().optional(),
  projectsCount: z.number().int().min(0).optional(),
  reportsCount: z.number().int().min(0).optional(),
  subscription: z
    .object({
      type: z.nativeEnum(SubscriptionPlanEnum).optional(),
      maxProjectsAllowed: z.number().int().min(0).optional(),
      paymentStatus: z
        .enum(["paid", "unpaid", "no_payment_required"])
        .optional(),
      api: z
        .object({
          apiAccessAllowed: z.boolean().optional(),
        })
        .optional(),
    })
    .optional(),
});

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ userId: string }> },
) {
  try {
    const actor = await requireUser(request);
    requireRole(actor);

    const { userId } = await context.params;
    const result = await getAdminUserById(userId);
    if (!result) {
      return jsonError("User not found", 404);
    }

    return jsonOk(result);
  } catch (error) {
    if (error instanceof AuthError) {
      return jsonError(error.message, error.status);
    }
    console.error("admin get user failed", error);
    return jsonError("Failed to fetch user", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ userId: string }> },
) {
  try {
    const actor = await requireUser(request);
    requireRole(actor);

    const { userId } = await context.params;
    const body = patchSchema.parse(await request.json());
    const user = await updateAdminUser(userId, body);
    if (!user) {
      return jsonError("User not found", 404);
    }

    return jsonOk({ message: "User updated successfully", user });
  } catch (error) {
    if (error instanceof AuthError) {
      return jsonError(error.message, error.status);
    }
    if (error instanceof z.ZodError) {
      return jsonError("Invalid request body", 400, error.issues);
    }
    console.error("admin patch user failed", error);
    return jsonError("Failed to update user", 500);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ userId: string }> },
) {
  try {
    const actor = await requireUser(request);
    requireRole(actor);

    const { userId } = await context.params;
    await deleteAdminUser(userId);
    return jsonOk({ message: "User deleted successfully" });
  } catch (error) {
    if (error instanceof AuthError) {
      return jsonError(error.message, error.status);
    }
    const message =
      error instanceof Error ? error.message : "Failed to delete user";
    if (message === "User not found") {
      return jsonError(message, 404);
    }
    if (message.includes("cannot be deleted")) {
      return jsonError(message, 403);
    }
    console.error("admin delete user failed", error);
    return jsonError("Failed to delete user", 500);
  }
}
