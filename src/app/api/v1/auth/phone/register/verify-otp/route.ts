import { NextRequest } from "next/server";

import {
  phoneAuthErrorResponse,
  verifyRegisterOtp,
} from "@/src/lib/server/auth/phoneAuthHandlers";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    return await verifyRegisterOtp(body);
  } catch (error) {
    console.error("phone register verify-otp failed", error);
    return phoneAuthErrorResponse(error);
  }
}
