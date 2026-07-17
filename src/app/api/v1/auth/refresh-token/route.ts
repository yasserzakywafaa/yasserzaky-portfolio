import { NextRequest } from "next/server";

import { setAuthCookies } from "@/src/lib/server/auth/setAuthCookies";
import { tokenService } from "@/src/lib/server/auth/tokenService";
import { getUserById } from "@/src/lib/server/db/mongo";
import { jsonError, jsonOk } from "@/src/lib/server/http/responses";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get(
      tokenService.cookieNames.refreshToken,
    )?.value;

    if (!refreshToken) {
      return jsonError("Refresh token missing", 401);
    }

    const payload = tokenService.verifyRefreshToken(refreshToken);
    const user = await getUserById(payload.userId);
    if (!user) {
      return jsonError("User not found", 401);
    }

    const tokenPair = tokenService.generateTokenPair({
      userId: user._id?.toString() || "",
      email: user.email,
    });

    const response = jsonOk({ success: true });
    setAuthCookies(response, tokenPair);
    return response;
  } catch (error) {
    console.error("Refresh token failed", error);
    return jsonError("Invalid refresh token", 401);
  }
}
