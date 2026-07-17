import { NextRequest, NextResponse } from "next/server";

import { findOrCreateGoogleUser } from "@/src/lib/server/auth/findOrCreateGoogleUser";
import { exchangeGoogleCode } from "@/src/lib/server/auth/googleOAuth";
import { setAuthCookies } from "@/src/lib/server/auth/setAuthCookies";
import { tokenService } from "@/src/lib/server/auth/tokenService";
import serverConfig from "@/src/lib/server/config";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const error = request.nextUrl.searchParams.get("error");

  if (error || !code) {
    return NextResponse.redirect(
      `${serverConfig.APP_URL}/login?error=google_auth_failed`,
    );
  }

  try {
    const profile = await exchangeGoogleCode(code);
    const user = await findOrCreateGoogleUser(profile);
    const tokenPair = tokenService.generateTokenPair({
      userId: user._id?.toString() || "",
      email: user.email,
    });

    const response = NextResponse.redirect(
      `${serverConfig.APP_URL}?authStatus=success&provider=google&userId=${user._id?.toString() || ""}`,
    );
    setAuthCookies(response, tokenPair);
    return response;
  } catch (err) {
    console.error("Google OAuth callback failed", err);
    return NextResponse.redirect(
      `${serverConfig.APP_URL}/login?error=google_auth_failed`,
    );
  }
}
