# Next.js API Boilerplate

A Vercel-ready Next.js App Router template with built-in API Route Handlers: MongoDB, Google OAuth + JWT cookies, OpenRouter AI (via `@yasserzakywafaa/server-core`), Resend email, n8n webhooks, and a monorepo-style `/dashboard`.

No separate Railway/Express server is required for this template.

## What's included

- Next.js App Router + React + TypeScript + MUI + PWA shell
- `src/app/api/v1/**` Route Handlers (Node.js runtime)
- MongoDB via `@yasserzakywafaa/server-core` `createMongoDatabase`
- Manual Google OAuth + phone OTP (Twilio Verify / DEV console fallback) + JWT httpOnly cookies (not Passport / Auth.js)
- Axios + `setupAuthAxios` from `@yasserzakywafaa/client-core/web`
- AppBar auth UI: Login/Register when logged out, `UserAccountButton` when logged in
- Login/Register with Google + accordion phone OTP (same pattern as the Express apps)
- OpenRouter AI (`src/actions/ai.ts` + `POST /api/v1/openai/create/data`)
- Resend contact form (`POST /api/v1/contact-support`)
- Inbound/outbound n8n webhooks
- Dashboard at `/dashboard` (overview, profile, Admin → Users)
- Admin users DataGrid at `/dashboard/admin/users` (+ per-user detail)

## Explicitly out of scope

Use the Express monorepo (`nextjs-nodejs-boilerplate`) when you need:

- Stripe / subscriptions
- Agenda / long-running workers
- Handlebars email templates
- Local filesystem pipelines / SSE
- Passport middleware stack
- Public API-key gated endpoints

## Quick start

1. Install dependencies (GitHub Packages token required for `@yasserzakywafaa/*`):

```bash
export GITHUB_PACKAGES_TOKEN=...
yarn install
```

If you develop with a local checkout of `server-core` beside this repo, `package.json` may use `file:../server-core`.

2. Copy env and fill keys:

```bash
cp .env.example .env
```

3. Run:

```bash
yarn dev
```

Open [http://localhost:1601](http://localhost:1601) (see `package.json` port).

### Minimal MVP env

- `MONGODB_URI` (or `_DEV` / `_PROD`)
- `OPENROUTER_API_KEY_DEV` / `_PROD`
- `N8N_WEBHOOK_URL` (+ optional `N8N_WEBHOOK_SECRET`)

### Full auth + dashboard env

Also set `JWT_SECRET`, `GOOGLE_OAUTH_*`, `NEXT_PUBLIC_APP_URL`, and for email `GMAIL_SENDER`, `GMAIL_FORWARD_TO`, `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN`.

Google OAuth callback URL (Authorized redirect URI in Google Cloud Console):

```text
{NEXT_PUBLIC_APP_URL}/api/v1/auth/google/callback
```

## Auth model

- Google: `GET /api/v1/auth/google` → callback sets `accessToken` / `refreshToken` cookies → redirects to `/dashboard`
- Phone: accordion OTP on `/login` and `/register` (Twilio Verify, or DEV console OTP when Twilio is unset)
- Middleware only checks cookie **presence** on `/dashboard/*` (Edge-safe; no Mongo)
- Route Handlers use `requireUser` / `requireRole` for real authz
- Browser dashboard calls use Axios + `setupAuthAxios` (401 → refresh → retry → logout)

Passport is intentionally not used here. Keep Passport on the Express boilerplate.

## Project structure (server)

```text
src/lib/server/          # server-only backend
src/app/api/v1/          # HTTP API
src/app/dashboard/       # App Router pages
src/app/features/Dashboard/  # page modules + stores
src/lib/application/shared/axiosConfig.ts
docs/API.md
```

## Using AI

```tsx
import { generateChatCompletion } from "@/src/actions/ai";

const result = await generateChatCompletion({
  prompt: "Write a haiku about TypeScript.",
});
```

Or authenticated HTTP:

```http
POST /api/v1/openai/create/data
```

## Docs

See [docs/API.md](docs/API.md) for the full endpoint list.
