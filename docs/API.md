# API reference (`/api/v1`)

All Route Handlers use the **Node.js** runtime (not Edge).

## Health

| Method | Path | Auth |
|--------|------|------|
| GET | `/api/v1/health` | none |

## Auth

| Method | Path | Auth |
|--------|------|------|
| GET | `/api/v1/auth/google` | none → Google redirect |
| GET | `/api/v1/auth/google/callback` | none → sets cookies → `/dashboard` |
| POST | `/api/v1/auth/phone/register/send-otp` | none — body `{ phoneNumber }` |
| POST | `/api/v1/auth/phone/register/verify-otp` | none — body `{ phoneNumber, otpCode, firstName, lastName?, gender?, language? }` → cookies |
| POST | `/api/v1/auth/phone/login/send-otp` | none — body `{ phoneNumber }` |
| POST | `/api/v1/auth/phone/login/verify-otp` | none — body `{ phoneNumber, otpCode }` → cookies |
| POST | `/api/v1/auth/refresh-token` | refresh cookie |
| POST | `/api/v1/auth/logout` | cookies cleared |
| GET | `/api/v1/auth/user-info` | access cookie |
| POST | `/api/v1/auth/update-user-info` | access cookie |
| DELETE | `/api/v1/auth/delete-account` | access cookie — body `{ confirmationPhrase }` |
| GET | `/api/v1/dashboard/profile` | access cookie — user + itemsCount |

Cookies: `accessToken` (15m), `refreshToken` (7d), httpOnly, `sameSite=lax`.

Phone OTP uses Twilio Verify when `TWILIO_*` is set. In local/dev without Twilio, the OTP is printed in the server console.

Self-service account deletion is blocked for `admin` / `super_admin` roles. Confirmation phrase: `I confirm to delete my account`.

## Contact

| Method | Path | Auth |
|--------|------|------|
| POST | `/api/v1/contact-support` | none |

Body: `{ name, email, subject, message }` — sends via Resend.

## AI

| Method | Path | Auth |
|--------|------|------|
| POST | `/api/v1/openai/create/data` | access cookie |

Body: `{ prompt, systemPrompt?, title?, model?, maxTokens? }`  
Persists to `main_collection` and fires outbound n8n webhook when configured.

Also: server action `generateChatCompletion` in `src/actions/ai.ts`.

## n8n

| Method | Path | Auth |
|--------|------|------|
| POST | `/api/v1/webhooks/n8n` | `X-Webhook-Secret` header when `N8N_WEBHOOK_SECRET` is set |

Outbound: `src/lib/server/webhooks/n8n.ts` posts to `N8N_WEBHOOK_URL` on create events.

## Dashboard

| Method | Path | Auth |
|--------|------|------|
| GET | `/api/v1/dashboard/overview/users-count` | access + admin |
| GET | `/api/v1/dashboard/admin/users` | access + admin — `?pageNumber&pageSize` |
| POST | `/api/v1/dashboard/admin/users` | access + admin — create user |
| GET | `/api/v1/dashboard/admin/users/:userId` | access + admin |
| PATCH | `/api/v1/dashboard/admin/users/:userId` | access + admin — role/status |
| DELETE | `/api/v1/dashboard/admin/users/:userId` | access + admin |
| POST | `/api/v1/dashboard/admin/users/:userId/block` | access + admin |
| POST | `/api/v1/dashboard/admin/users/:userId/unblock` | access + admin |

Admin roles: `admin`, `super_admin`.

## Env matrix

| Variable | Used by |
|----------|---------|
| `MONGODB_URI` / `_DEV` / `_PROD` | DB |
| `JWT_SECRET` | Auth cookies |
| `GOOGLE_OAUTH_CLIENT_ID` / `SECRET` | Google login |
| `TWILIO_ACCOUNT_SID` / `AUTH_TOKEN` / `VERIFY_SERVICE_SID` | Phone OTP (optional in local; DEV console fallback) |
| `PHONE_OTP_EXPIRY_SECONDS` / `PHONE_OTP_MAX_ATTEMPTS` | DEV OTP store limits |
| `NEXT_PUBLIC_APP_URL` | OAuth callback + OpenRouter referer |
| `OPENROUTER_API_KEY_DEV` / `_PROD` | AI |
| `OPENROUTER_DEFAULT_MODEL_NAME` | AI |
| `GMAIL_SENDER`, `GMAIL_FORWARD_TO`, `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN` | Contact (Gmail OAuth2) |
| `N8N_WEBHOOK_URL`, `N8N_WEBHOOK_SECRET` | n8n |
| `NEXT_PUBLIC_PREVIEW_SECRET` | Axios preview header |
| `GITHUB_PACKAGES_TOKEN` | Install private packages |
