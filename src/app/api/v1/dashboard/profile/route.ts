import { NextRequest } from "next/server";

import { requireUserResponse } from "@/src/lib/server/auth/requireUser";
import {
  countDocuments,
  DBCollectionsEnum,
} from "@/src/lib/server/db/mongo";
import { jsonError, jsonOk } from "@/src/lib/server/http/responses";
import { sanitizeUserForResponse } from "@/src/lib/server/types/user";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const result = await requireUserResponse(request);
  if ("error" in result) {
    return result.error;
  }

  const userId = result.user._id?.toString();
  if (!userId) {
    return jsonError("User id missing", 400);
  }

  const itemsCount = await countDocuments(
    { userId },
    DBCollectionsEnum.main_collection,
  );

  return jsonOk({
    user: sanitizeUserForResponse(result.user),
    itemsCount,
  });
}
