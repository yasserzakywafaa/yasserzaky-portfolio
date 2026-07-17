import { jsonOk } from "@/src/lib/server/http/responses";

export const runtime = "nodejs";

export async function GET() {
  return jsonOk({
    status: "ok",
    service: "nextjs-api-boilerplate",
    timestamp: new Date().toISOString(),
  });
}
