import { NextRequest } from "next/server";
import { z } from "zod";

import {
  createDocument,
  DBCollectionsEnum,
} from "@/src/lib/server/db/mongo";
import { jsonError, jsonOk } from "@/src/lib/server/http/responses";
import { CreationSourceEnum } from "@/src/lib/server/types/baseData";
import { verifyN8nSecret } from "@/src/lib/server/webhooks/n8n";

export const runtime = "nodejs";

const bodySchema = z.object({
  title: z.string().optional(),
  content: z.string().optional(),
  userId: z.string().optional(),
  data: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(request: NextRequest) {
  const secret =
    request.headers.get("x-webhook-secret") ??
    request.headers.get("X-Webhook-Secret");

  if (!verifyN8nSecret(secret)) {
    return jsonError("Invalid webhook secret", 401);
  }

  try {
    const body = bodySchema.parse(await request.json());
    const docId = await createDocument(
      {
        userId: body.userId ?? "n8n",
        title: body.title ?? "n8n inbound",
        content: body.content ?? "",
        ...(body.data ?? {}),
        createdAt: new Date(),
        creationSource: CreationSourceEnum.N8N,
      },
      DBCollectionsEnum.main_collection,
    );

    return jsonOk({ id: String(docId), success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return jsonError("Invalid request body", 400, error.issues);
    }
    console.error("n8n inbound webhook failed", error);
    return jsonError("Webhook processing failed", 500);
  }
}
