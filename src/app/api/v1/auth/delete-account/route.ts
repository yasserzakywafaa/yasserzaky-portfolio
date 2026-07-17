import { NextRequest } from "next/server";
import { z } from "zod";

import { clearAuthCookies } from "@/src/lib/server/auth/setAuthCookies";
import { deleteUserAccount } from "@/src/lib/server/auth/deleteUserAccount";
import { requireUserResponse } from "@/src/lib/server/auth/requireUser";
import { jsonError, jsonOk } from "@/src/lib/server/http/responses";
import { hasAdminRights } from "@/src/lib/server/types/user";

export const runtime = "nodejs";

const DELETE_ACCOUNT_CONFIRMATION_PHRASE = "I confirm to delete my account";

const bodySchema = z.object({
  confirmationPhrase: z.string().min(1),
});

export async function DELETE(request: NextRequest) {
  const result = await requireUserResponse(request);
  if ("error" in result) {
    return result.error;
  }

  const { user } = result;

  if (hasAdminRights(user)) {
    return jsonError(
      "Admin accounts cannot be deleted via self-service",
      403,
    );
  }

  try {
    const body = bodySchema.parse(await request.json());

    if (body.confirmationPhrase.trim() !== DELETE_ACCOUNT_CONFIRMATION_PHRASE) {
      return jsonError(
        `Please type "${DELETE_ACCOUNT_CONFIRMATION_PHRASE}" to confirm`,
        400,
      );
    }

    const userId = user._id?.toString();
    if (!userId) {
      return jsonError("User id missing", 400);
    }

    const deletion = await deleteUserAccount(userId, {
      blockAdminSelfDelete: true,
    });

    const response = jsonOk({
      message: "Account deleted successfully",
      deleted: deletion.deleted,
      warnings: deletion.warnings,
    });
    clearAuthCookies(response);
    return response;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return jsonError("Confirmation phrase is required", 400);
    }

    const message =
      error instanceof Error ? error.message : "Failed to delete account";

    if (message === "User not found") {
      return jsonError(message, 404);
    }
    if (message === "Admin accounts cannot be deleted via self-service") {
      return jsonError(message, 403);
    }

    console.error("delete-account failed", error);
    return jsonError("Failed to delete account", 500);
  }
}
