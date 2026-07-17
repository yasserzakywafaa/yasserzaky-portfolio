import "server-only";

import axios from "axios";

import serverConfig from "../config";

export interface N8nWebhookPayload {
  eventName: string;
  data: Record<string, unknown>;
}

export const triggerN8nWebhook = async (
  payload: N8nWebhookPayload,
): Promise<void> => {
  if (!serverConfig.N8N_WEBHOOK_URL) {
    console.warn("N8N_WEBHOOK_URL is not set; skipping outbound webhook");
    return;
  }

  try {
    await axios.post(serverConfig.N8N_WEBHOOK_URL, payload, {
      headers: {
        "Content-Type": "application/json",
        ...(serverConfig.N8N_WEBHOOK_SECRET
          ? { "X-Webhook-Secret": serverConfig.N8N_WEBHOOK_SECRET }
          : {}),
      },
      timeout: 15_000,
    });
    console.log(`n8n webhook "${payload.eventName}" triggered`);
  } catch (error) {
    console.error(`Failed to trigger n8n webhook "${payload.eventName}"`, error);
  }
};

export const verifyN8nSecret = (requestSecret: string | null): boolean => {
  if (!serverConfig.N8N_WEBHOOK_SECRET) {
    return true;
  }
  return requestSecret === serverConfig.N8N_WEBHOOK_SECRET;
};
