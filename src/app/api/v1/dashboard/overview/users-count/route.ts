import { NextRequest } from "next/server";

import { AuthError } from "@/src/lib/server/auth/requireUser";
import { requireRole } from "@/src/lib/server/auth/requireRole";
import { requireUser } from "@/src/lib/server/auth/requireUser";
import {
  countDocuments,
  DBCollectionsEnum,
} from "@/src/lib/server/db/mongo";
import { jsonError, jsonOk } from "@/src/lib/server/http/responses";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser(request);
    requireRole(user);

    const count = await countDocuments({}, DBCollectionsEnum.users);
    return jsonOk({ count });
  } catch (error) {
    if (error instanceof AuthError) {
      return jsonError(error.message, error.status);
    }
    console.error("users-count failed", error);
    return jsonError("Failed to fetch users count", 500);
  }
}
