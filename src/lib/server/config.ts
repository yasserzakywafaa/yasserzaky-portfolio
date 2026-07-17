import "server-only";

const nodeEnv = process.env.NODE_ENV ?? "development";
const publicEnv = process.env.NEXT_PUBLIC_ENV ?? "local";

const serverConfig = {
  NODE_ENV: nodeEnv,
  PUBLIC_ENV: publicEnv,
  IS_DEV:
    nodeEnv === "development" ||
    publicEnv === "local" ||
    publicEnv === "development",
  IS_PROD: nodeEnv === "production" || publicEnv === "production",

  APP_URL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:1601",
  APP_TITLE: "Next.js API Boilerplate",

  JWT_SECRET: process.env.JWT_SECRET ?? "",

  MONGODB_URI: process.env.MONGODB_URI ?? "",
  MONGODB_URI_DEV: process.env.MONGODB_URI_DEV ?? "",
  MONGODB_URI_PROD: process.env.MONGODB_URI_PROD ?? "",

  GOOGLE_OAUTH_CLIENT_ID: process.env.GOOGLE_OAUTH_CLIENT_ID ?? "",
  GOOGLE_OAUTH_CLIENT_SECRET: process.env.GOOGLE_OAUTH_CLIENT_SECRET ?? "",

  OPENROUTER_API_KEY:
    nodeEnv === "development"
      ? process.env.OPENROUTER_API_KEY_DEV
      : process.env.OPENROUTER_API_KEY_PROD,
  OPENROUTER_DEFAULT_MODEL_NAME:
    process.env.OPENROUTER_DEFAULT_MODEL_NAME ?? "openai/gpt-5-mini",

  GMAIL_SENDER: process.env.GMAIL_SENDER ?? "",
  GMAIL_FORWARD_TO: process.env.GMAIL_FORWARD_TO ?? "",
  GMAIL_CLIENT_ID: process.env.GMAIL_CLIENT_ID ?? "",
  GMAIL_CLIENT_SECRET: process.env.GMAIL_CLIENT_SECRET ?? "",
  GMAIL_REFRESH_TOKEN: process.env.GMAIL_REFRESH_TOKEN ?? "",

  N8N_WEBHOOK_URL: process.env.N8N_WEBHOOK_URL ?? "",
  N8N_WEBHOOK_SECRET: process.env.N8N_WEBHOOK_SECRET ?? "",

  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID ?? "",
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN ?? "",
  TWILIO_VERIFY_SERVICE_SID: process.env.TWILIO_VERIFY_SERVICE_SID ?? "",
  PHONE_OTP_EXPIRY_SECONDS: Number(process.env.PHONE_OTP_EXPIRY_SECONDS ?? 300),
  PHONE_OTP_MAX_ATTEMPTS: Number(process.env.PHONE_OTP_MAX_ATTEMPTS ?? 5),

  get OAUTH_CALLBACK_URL() {
    return `${this.APP_URL}/api/v1/auth/google/callback`;
  },
};

export default serverConfig;
