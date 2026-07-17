import { NextRequest } from "next/server";

import {
  phoneAuthErrorResponse,
  sendLoginOtp,
} from "@/src/lib/server/auth/phoneAuthHandlers";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { phoneNumber?: string };
    return await sendLoginOtp(body.phoneNumber);
  } catch (error) {
    console.error("phone login send-otp failed", error);
    return phoneAuthErrorResponse(error);
  }
}
