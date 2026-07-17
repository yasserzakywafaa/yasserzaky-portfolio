import { NextRequest } from "next/server";

import { requireUserResponse } from "@/src/lib/server/auth/requireUser";
import { jsonOk } from "@/src/lib/server/http/responses";
import { sanitizeUserForResponse } from "@/src/lib/server/types/user";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const result = await requireUserResponse(request);
  if ("error" in result) {
    return result.error;
  }

  return jsonOk({
    user: sanitizeUserForResponse(result.user),
  });
}
