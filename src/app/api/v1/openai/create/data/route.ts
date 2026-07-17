import { NextRequest } from "next/server";
import { z } from "zod";

import { requireUserResponse } from "@/src/lib/server/auth/requireUser";
import serverConfig from "@/src/lib/server/config";
import {
  createDocument,
  DBCollectionsEnum,
} from "@/src/lib/server/db/mongo";
import { jsonError, jsonOk } from "@/src/lib/server/http/responses";
import { CreationSourceEnum } from "@/src/lib/server/types/baseData";
import { triggerN8nWebhook } from "@/src/lib/server/webhooks/n8n";
import { handleOpenRouterAIRequest } from "@/src/lib/ai/openRouterClient";
import aiConfig from "@/src/lib/ai/config";

export const runtime = "nodejs";
export const maxDuration = 60;

const bodySchema = z.object({
  prompt: z.string().min(1),
  systemPrompt: z.string().optional(),
  title: z.string().optional(),
  model: z.string().optional(),
  maxTokens: z.number().int().positive().optional(),
});

export async function POST(request: NextRequest) {
  const auth = await requireUserResponse(request);
  if ("error" in auth) {
    return auth.error;
  }

  try {
    const body = bodySchema.parse(await request.json());
    const model = body.model ?? aiConfig.OPENROUTER_DEFAULT_MODEL_NAME;

    const completion = await handleOpenRouterAIRequest(
      model,
      [
        ...(body.systemPrompt
          ? [{ role: "system" as const, content: body.systemPrompt }]
          : []),
        { role: "user" as const, content: body.prompt },
      ],
      { max_tokens: body.maxTokens },
    );

    const content = completion.choices?.[0]?.message?.content ?? "";
    const title = body.title ?? "AI generated data";

    const docId = await createDocument(
      {
        userId: auth.user._id?.toString() ?? auth.user.userId,
        title,
        content,
        prompt: body.prompt,
        createdAt: new Date(),
        creationSource: CreationSourceEnum.GUI,
      },
      DBCollectionsEnum.main_collection,
    );

    await triggerN8nWebhook({
      eventName: "New Data Added",
      data: {
        id: String(docId),
        title,
        content,
        userId: auth.user._id?.toString(),
        email: auth.user.email,
        isDev: serverConfig.IS_DEV,
        isProd: serverConfig.IS_PROD,
        creationSource: CreationSourceEnum.GUI,
      },
    });

    return jsonOk({
      id: String(docId),
      title,
      content,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return jsonError("Invalid request body", 400, error.issues);
    }
    console.error("openai/create/data failed", error);
    return jsonError(
      error instanceof Error ? error.message : "AI request failed",
      500,
    );
  }
}
