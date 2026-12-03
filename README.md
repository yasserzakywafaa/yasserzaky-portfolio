# Yasser Zaky · Portfolio

**[yasserzaky.com](https://yasserzaky.com)** · [Design work](https://yasserzaky.com/design) · [LinkedIn](https://www.linkedin.com/in/yasserzakywafaa)

I'm a **Senior Frontend Engineer** (React, TypeScript, Next.js, MUI) based in Portugal, and the technical
co-founder / Tech Lead of **[SwissLII](https://www.swisslii.com)**, where we build AI products like TalePod, Blogz,
Aodit, Hopover and Hirivo.

This repo is my portfolio site, and a working sample of how I build frontends: server-first, fast, and with content
anyone can edit in Notion.

## ✨ Highlights

- **Notion as the CMS.** Every word, photo, logo and PDF comes from one Notion page. The repo holds no personal
  content, and a Notion edit is live within about a minute.
- **Server Components + ISR.** Pages render on the server from typed, `zod`-validated data and are cached at the
  edge. Only small islands (nav, dock, carousels) ship JavaScript.
- **Built to stay up.** Rate limiting, retries and stale-if-error caching. If Notion is down, visitors keep seeing
  the last good page.
- **Stable media.** Notion's file links expire, so images and the resume PDF go through versioned proxies,
  optimised with `sharp` and cached as immutable.
- **Pixel-art design system** on MUI CSS variables: light/dark with no flash, hard shadows, self-hosted fonts.
- **Bilingual `/design` gallery** (English + Arabic RTL), OG images, JSON-LD, sitemap, and GA4 with Consent Mode.

## 🤖 Built with AI, reviewed by me

Most of the code was written by my AI coding agent, from my specs and feedback, in small pull requests. As Tech
Lead I set the architecture, reviewed every change and ran the quality passes (dead-code removal, lint and
TypeScript setup, CI). Automated reviews and preview deployments check each change before it ships.

## 🏗️ How it works

```mermaid
flowchart LR
  N[(Notion)] -->|rate-limited reads| R[Reader + zod]
  R -->|typed Resume| P["Pages: / and /design<br/>Server Components, ISR 60 s"]
  R -->|file manifest| F["Media proxies<br/>sharp + Runtime Cache"]
  P --> V[Vercel edge]
  F --> V
```

More detail: [Notion content model](docs/notion-content.md) · [Caching and failure handling](docs/caching.md) ·
[AI agents section](docs/agents-section.md) · [Analytics](docs/analytics.md)

## 🧱 Tech stack

**Next.js 16** (App Router, React 19) · **TypeScript** (strict) · **MUI 9** · Notion API · zod · sharp · Swiper ·
Vercel · Vitest · ESLint · GitHub Actions

## 📁 Project structure

```text
src/
├── app/(portfolio)/        # pages, layout, OG images, media proxy routes, /maintenance
├── components/portfolio/   # sections (server) + small client islands
├── lib/portfolio/resume/   # Notion reader, schema, mapper, file cache, tests
├── lib/portfolio/theme/    # design tokens + MUI theme
└── lib/analytics/          # GA4 + consent
```

## 🚀 Getting started

```bash
yarn install
cp .env.example .env.local   # set NOTION_TOKEN
yarn dev                     # http://localhost:1601
```

Without `NOTION_TOKEN` the site still runs and shows the maintenance page. All variables are documented in
[`.env.example`](.env.example).

| Script | What |
| --- | --- |
| `yarn dev` | Dev server on port 1601 |
| `yarn build` / `yarn start` | Production build / serve |
| `yarn check` | Typecheck + lint + tests |
| `yarn test` | Tests only ([live Notion options](docs/notion-content.md#tests-against-notion)) |

Deployed on Vercel from `master`; every pull request gets a preview (no indexing, no analytics).

## 📄 License

Code is [MIT](LICENSE). The content (text, photos, logos, PDFs) lives in Notion and isn't covered.
