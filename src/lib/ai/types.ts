export type ChatRole = "system" | "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface ChatRequestOptions {
  max_tokens?: number;
  response_format?: { type: string };
  externalOpenAiApiKey?: string;
}

export type ActionResult<T> =
  | ({ success: true } & T)
  | { success: false; error: string };
