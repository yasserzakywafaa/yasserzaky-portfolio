Archived: Next.js + Node.js Boilerplate

Status: Archived — Superseded by dedicated boilerplates.

---

Why Archived

This repo attempted to combine Next.js (App Router) with a separate Express server. That pattern is an anti-pattern:

- Next.js API routes (app/api/\*) replace Express for REST, webhooks, auth callbacks
- Server Components replace backend data-fetching layers
- Middleware replaces Express middleware (auth, rate-limit, CORS)
- Single deploy on Vercel eliminates CORS, env sync, double infra

Running Express alongside Next.js adds complexity with no benefit.

---

Use Instead

| Need                                                          | Use This Boilerplate                                                                                                                                                       |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SEO, marketing pages, content-heavy, auth + API in one deploy | nextjs-api-boilerplate (https://github.com/yasserzakywafaa/nextjs-api-boilerplate) — Next.js server-first, MongoDB, Auth (Google OAuth + JWT), Email, Webhooks, PWA        |
| Dashboards, tools, internal apps, mobile-first, no SEO needed | reactjs-rn-nodejs-boilerplate (https://github.com/yasserzakywafaa/reactjs-rn-nodejs-boilerplate) — React + Vite (SPA) + Express API + React Native (Expo), shared packages |
| Python backend (ML/AI, data science)                          | reactjs-python-boilerplate / nextjs-python-boilerplate (planned)                                                                                                           |

---

What This Repo Contained

- client/ — Next.js 15 (App Router), MUI, TypeScript, @yasserzakywafaa/client-core@0.4.1
- server/ — Express + MongoDB, Passport (Google OAuth), Stripe, OpenAI, @yasserzakywafaa/server-core@0.3.0
- Shared packages via GitHub Packages
- Docker + Railway deploy configs
- GA4 analytics, cookie policy, Vercel preview CORS handling

All patterns above are preserved and improved in the replacement boilers.

---

History

- Created: 2025-05-02
- Migrated to core packages: 2026-07-15 (PR #3)
- Archived: 2026-07-18

---

Restore

If you need this pattern for a legacy migration:

bash
Unarchive on GitHub (Settings → General → Unarchive)
Or clone at archive commit:
git clone --branch archive-final-readme https://github.com/yasserzakywafaa/nextjs-nodejs-boilerplate.git

---

Maintained by: Yasser Zaky (@yasserzakywafaa)
Portfolio: (https://yasserzaky.com)
