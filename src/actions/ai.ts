"use server";

import aiConfig from "@/src/lib/ai/config";
import { handleOpenRouterAIRequest } from "@/src/lib/ai/openRouterClient";
import retry from "@/src/lib/utils/retry";
import type { ActionResult, ChatMessage } from "@/src/lib/ai/types";

export interface GenerateChatInput {
  prompt: string;
  systemPrompt?: string;
  model?: string;
  maxTokens?: number;
  // Optional bring-your-own-key: routes the request directly to OpenAI.
  externalOpenAiApiKey?: string;
}

export type GenerateChatResult = ActionResult<{ content: string }>;

export const generateChatCompletion = async (
  input: GenerateChatInput,
): Promise<GenerateChatResult> => {
  const prompt = input.prompt?.trim();

  if (!prompt) {
    return { success: false, error: "A non-empty prompt is required." };
  }

  const messages: ChatMessage[] = [];
  if (input.systemPrompt?.trim()) {
    messages.push({ role: "system", content: input.systemPrompt.trim() });
  }
  messages.push({ role: "user", content: prompt });

  try {
    const completion = await retry(
      () =>
        handleOpenRouterAIRequest(
          input.model ?? aiConfig.OPENROUTER_DEFAULT_MODEL_NAME,
          messages,
          {
            max_tokens: input.maxTokens ?? aiConfig.AI_MAX_TOKENS.DEFAULT,
            externalOpenAiApiKey: input.externalOpenAiApiKey,
          },
        ),
      3,
      2000,
    );

    const rawContent = completion?.choices?.[0]?.message?.content;
    const content = typeof rawContent === "string" ? rawContent : undefined;

    if (!content) {
      return { success: false, error: "The model returned an empty response." };
    }

    return { success: true, content };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown AI request error.";
    console.error("❌ generateChatCompletion failed:", message);
    return { success: false, error: message };
  }
};
