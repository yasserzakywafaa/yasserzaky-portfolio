import { NextRequest } from "next/server";

import {
  phoneAuthErrorResponse,
  sendRegisterOtp,
} from "@/src/lib/server/auth/phoneAuthHandlers";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { phoneNumber?: string };
    return await sendRegisterOtp(body.phoneNumber);
  } catch (error) {
    console.error("phone register send-otp failed", error);
    return phoneAuthErrorResponse(error);
  }
}
