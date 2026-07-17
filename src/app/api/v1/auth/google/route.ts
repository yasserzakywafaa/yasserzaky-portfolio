import { NextResponse } from "next/server";

import { getGoogleAuthorizeUrl } from "@/src/lib/server/auth/googleOAuth";
import { jsonError } from "@/src/lib/server/http/responses";

export const runtime = "nodejs";

export async function GET() {
  try {
    const url = getGoogleAuthorizeUrl();
    return NextResponse.redirect(url);
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Google OAuth not configured",
      500,
    );
  }
}
