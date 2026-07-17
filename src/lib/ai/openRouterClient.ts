import "server-only";

import {
  createOpenRouterClient as createCoreOpenRouterClient,
  type OpenRouterService,
} from "@yasserzakywafaa/server-core";

import aiConfig from "./config";
import type { ChatMessage, ChatRequestOptions } from "./types";

let openRouterService: OpenRouterService | undefined;

const getOpenRouterService = (): OpenRouterService => {
  openRouterService ??= createCoreOpenRouterClient({
    apiKey: aiConfig.OPENROUTER_API_KEY,
    appUrl: aiConfig.APP_URL,
    appTitle: aiConfig.APP_TITLE,
    defaultMaxTokens: aiConfig.AI_MAX_TOKENS.DEFAULT,
  });
  return openRouterService;
};

/** @deprecated Prefer handleOpenRouterAIRequest — kept for call-site compatibility */
export const createOpenRouterClient = (externalApiKey?: string) =>
  getOpenRouterService().createClient(externalApiKey);

export const normalizeModelName = (
  modelName: string,
  isDirectOpenAI: boolean,
): string => getOpenRouterService().normalizeModelName(modelName, isDirectOpenAI);

export const handleOpenRouterAIRequest = async (
  modelName: string,
  messages: ChatMessage[],
  options: ChatRequestOptions = {},
) =>
  getOpenRouterService().handleOpenRouterAIRequest(modelName, messages as never, {
    max_tokens: options.max_tokens,
    response_format: options.response_format as never,
    externalOpenAiApiKey: options.externalOpenAiApiKey,
  });

export const handleOpenRouterHttpRequest = async (
  model: string,
  messages: Array<{ role: string; content: string }>,
  options: {
    max_tokens?: number;
    response_format?: { type: string };
    provider?: { only: string[] };
  } = {},
) =>
  getOpenRouterService().handleOpenRouterHttpRequest(model, messages as never, {
    max_tokens: options.max_tokens,
    response_format: options.response_format as never,
    provider: options.provider,
  });
