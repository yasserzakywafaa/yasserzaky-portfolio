import { NextRequest } from "next/server";

import {
  phoneAuthErrorResponse,
  verifyLoginOtp,
} from "@/src/lib/server/auth/phoneAuthHandlers";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    return await verifyLoginOtp(body);
  } catch (error) {
    console.error("phone login verify-otp failed", error);
    return phoneAuthErrorResponse(error);
  }
}
