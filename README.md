# Next.js API Boilerplate

A neutral Next.js 15 starter you can copy to begin any new project. It ships with the App Router, MUI, SCSS, a PWA shell, light/dark theming, and an OpenRouter-powered AI layer exposed through a server action, so you can call language models without standing up a separate backend service.

## What's included

- Next.js 15 (App Router) + React 19 + TypeScript
- MUI + SCSS with light/dark mode toggle
- PWA manifest and icons
- AI layer (OpenAI SDK pointed at OpenRouter) exposed as a server action
- Example `/demo/ai` page wired to the AI server action

## Quick start

1. Install dependencies:

```bash
yarn install
```

2. Copy the environment template and fill in your keys:

```bash
cp .env.example .env
```

3. Set an OpenRouter API key (`OPENROUTER_API_KEY_DEV` for development, `OPENROUTER_API_KEY_PROD` otherwise). Get one at [openrouter.ai](https://openrouter.ai).

4. Run the development server (port 1600):

```bash
yarn dev
```

Open [http://localhost:1600](http://localhost:1600) and visit `/demo/ai` to try a chat completion.

## Using AI in your app

Call the server action from any client or server component:

```tsx
import { generateChatCompletion } from "@/src/actions/ai";

const result = await generateChatCompletion({
  prompt: "Write a haiku about TypeScript.",
  systemPrompt: "You are a concise assistant.", // optional
});

if (result.success) {
  console.log(result.content);
} else {
  console.error(result.error);
}
```

The action accepts an optional `externalOpenAiApiKey` to route the request directly to OpenAI (bring-your-own-key) instead of OpenRouter, plus optional `model` and `maxTokens` overrides.

## Project structure

```
src/
  actions/
    ai.ts                 # "use server" — public AI API for components
  app/
    demo/ai/              # Example AI demo page (page + client form)
    (pages)/about/        # About page
    layout.tsx, page.tsx  # Root layout + home page
    manifest.ts           # PWA manifest
  components/             # ApplicationBar, Footer, Logo, PageContainer, etc.
  lib/
    ai/
      config.ts           # AI env + model defaults (server-only)
      openRouterClient.ts # OpenRouter/OpenAI client + chat helpers (server-only)
      types.ts            # Shared AI types
    application/          # Global store, theme, routes, constants
    utils/
      retry.ts            # Generic retry helper (server-only)
```

## Extending

- Add more server actions under `src/actions/`. Keep AI calls going through `handleOpenRouterAIRequest` from `src/lib/ai/openRouterClient.ts`.
- All files under `src/lib/ai/` import `server-only` to prevent accidental client bundling. Keep secret-using code there.
- Reach for a Route Handler (`src/app/api/.../route.ts`) instead of a server action when you need streaming responses, webhooks, or to expose a public HTTP endpoint.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_ENV` | no | App environment flag (`local`, `development`, `production`). |
| `NEXT_PUBLIC_APP_URL` | no | App URL sent as the OpenRouter `HTTP-Referer` header. |
| `OPENROUTER_API_KEY_DEV` | yes (dev) | OpenRouter key used when `NODE_ENV=development`. |
| `OPENROUTER_API_KEY_PROD` | yes (prod) | OpenRouter key used otherwise. |
| `OPENROUTER_DEFAULT_MODEL_NAME` | no | Default model (defaults to `openai/gpt-5-mini`). |
