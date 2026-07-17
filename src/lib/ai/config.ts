import "server-only";

const aiConfig = {
  OPENROUTER_API_KEY:
    process.env.NODE_ENV === "development"
      ? process.env.OPENROUTER_API_KEY_DEV
      : process.env.OPENROUTER_API_KEY_PROD,

  OPENROUTER_DEFAULT_MODEL_NAME:
    process.env.OPENROUTER_DEFAULT_MODEL_NAME ?? "openai/gpt-5-mini",

  AI_MAX_TOKENS: {
    DEFAULT: 4000,
  },

  APP_URL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:1601",

  APP_TITLE: "Next.js API Boilerplate",
};

export default aiConfig;
