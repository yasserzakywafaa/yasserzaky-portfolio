import { NextRequest } from "next/server";

import { AuthError } from "@/src/lib/server/auth/requireUser";
import { requireRole } from "@/src/lib/server/auth/requireRole";
import { requireUser } from "@/src/lib/server/auth/requireUser";
import { jsonError, jsonOk } from "@/src/lib/server/http/responses";
import { blockUser } from "@/src/lib/server/services/adminUsersService";

export const runtime = "nodejs";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ userId: string }> },
) {
  try {
    const actor = await requireUser(request);
    requireRole(actor);

    const { userId } = await context.params;
    const user = await blockUser(userId);
    if (!user) {
      return jsonError("User not found", 404);
    }

    return jsonOk({ message: "User blocked successfully", user });
  } catch (error) {
    if (error instanceof AuthError) {
      return jsonError(error.message, error.status);
    }
    console.error("admin block user failed", error);
    return jsonError("Failed to block user", 500);
  }
}
