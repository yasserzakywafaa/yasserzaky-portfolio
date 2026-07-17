import { clearAuthCookies } from "@/src/lib/server/auth/setAuthCookies";
import { jsonOk } from "@/src/lib/server/http/responses";

export const runtime = "nodejs";

export async function POST() {
  const response = jsonOk({ success: true });
  clearAuthCookies(response);
  return response;
}
