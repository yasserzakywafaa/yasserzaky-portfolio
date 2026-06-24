import "server-only";

import { OpenAI } from "openai";
import aiConfig from "./config";
import type { ChatMessage, ChatRequestOptions } from "./types";

/**
 * Creates an OpenAI client - either direct OpenAI or via OpenRouter
 *
 * @param externalApiKey - Optional user-provided OpenAI API key.
 *                         If provided: creates a direct OpenAI client (bypasses
 *                         OpenRouter, uses the user's OpenAI credits).
 *                         If not provided: creates an OpenRouter client.
 * @returns Configured OpenAI client instance
 */
export const createOpenRouterClient = (externalApiKey?: string): OpenAI => {
  // Scenario 1: User provided their own OpenAI key - use OpenAI directly.
  if (externalApiKey) {
    return new OpenAI({
      apiKey: externalApiKey,
    });
  }

  // Scenario 2: No user key provided - use OpenRouter.
  const openRouterApiKey = aiConfig.OPENROUTER_API_KEY;
  if (!openRouterApiKey) {
    throw new Error(
      "❌ OpenRouter API key is required. Please set OPENROUTER_API_KEY_DEV or OPENROUTER_API_KEY_PROD in your environment variables.",
    );
  }

  return new OpenAI({
    apiKey: openRouterApiKey,
    baseURL: "https://openrouter.ai/api/v1",
    defaultHeaders: {
      "HTTP-Referer": aiConfig.APP_URL,
      "X-Title": aiConfig.APP_TITLE,
    },
  });
};

/**
 * Converts OpenRouter model names to direct OpenAI model names.
 * Example: "openai/gpt-5-mini" -> "gpt-5-mini"
 */
export const normalizeModelName = (
  modelName: string,
  isDirectOpenAI: boolean,
): string => {
  if (!isDirectOpenAI) {
    // Using OpenRouter - return as-is (supports "openai/gpt-5-mini" format).
    return modelName;
  }

  // Using direct OpenAI - strip "openai/" prefix if present.
  if (modelName.startsWith("openai/")) {
    return modelName.replace("openai/", "");
  }

  // Remove any suffixes like ":online" for direct OpenAI.
  return modelName.split(":")[0] ?? modelName;
};

export const handleOpenRouterAIRequest = async (
  modelName: string,
  messages: ChatMessage[],
  options: ChatRequestOptions = {},
): Promise<any> => {
  // Use direct OpenAI if an external key is provided.
  if (options.externalOpenAiApiKey) {
    const openai = createOpenRouterClient(options.externalOpenAiApiKey);
    return await openai.chat.completions.create({
      model: normalizeModelName(modelName, true),
      messages: messages as any,
      ...(options.response_format && {
        response_format: options.response_format as any,
      }),
      max_tokens: options.max_tokens || aiConfig.AI_MAX_TOKENS.DEFAULT,
    });
  }

  // Use OpenRouter.
  const isOpenAIModel = modelName.startsWith("openai/");
  if (isOpenAIModel) {
    // Use OpenRouter with provider.only for OpenAI models to prevent fallback.
    const response = await handleOpenRouterHttpRequest(modelName, messages, {
      max_tokens: options.max_tokens || aiConfig.AI_MAX_TOKENS.DEFAULT,
      response_format: options.response_format,
      provider: { only: ["openai"] },
    });
    return { choices: response.choices || [] };
  }

  // Use the OpenRouter SDK for non-OpenAI models.
  const openai = createOpenRouterClient();
  return await openai.chat.completions.create({
    model: modelName,
    messages: messages as any,
    ...(options.response_format && {
      response_format: options.response_format as any,
    }),
    max_tokens: options.max_tokens || aiConfig.AI_MAX_TOKENS.DEFAULT,
  });
};

/**
 * Makes a direct HTTP request to the OpenRouter API with OpenRouter-specific
 * parameters (e.g. `provider.only`) that the OpenAI SDK does not support.
 */
export const handleOpenRouterHttpRequest = async (
  model: string,
  messages: Array<{ role: string; content: string }>,
  options: {
    max_tokens?: number;
    response_format?: { type: string };
    provider?: { only: string[] };
  } = {},
): Promise<any> => {
  const openRouterApiKey = aiConfig.OPENROUTER_API_KEY;

  if (!openRouterApiKey) {
    throw new Error(
      "❌ OpenRouter API key is required. Please set OPENROUTER_API_KEY_DEV or OPENROUTER_API_KEY_PROD in your environment variables.",
    );
  }

  const requestBody: any = {
    model,
    messages,
    ...options,
  };

  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openRouterApiKey}`,
        "HTTP-Referer": aiConfig.APP_URL,
        "X-Title": aiConfig.APP_TITLE,
      },
      body: JSON.stringify(requestBody),
    },
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errorMessage =
      errorData.error?.message ||
      `HTTP ${response.status}: ${response.statusText}`;
    throw new Error(errorMessage);
  }

  return await response.json();
};
