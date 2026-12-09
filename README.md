# Yasser Zaky · Portfolio

[![CI](https://github.com/yasserzakywafaa/yasserzaky-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/yasserzakywafaa/yasserzaky-portfolio/actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![MUI 9](https://img.shields.io/badge/MUI-9-007fff?logo=mui&logoColor=white)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

**[yasserzaky.com](https://yasserzaky.com)** · [Design work](https://yasserzaky.com/design) · [LinkedIn](https://www.linkedin.com/in/yasserzakywafaa)

**Senior Frontend Engineer / AI Product Builder** with 9+ years of React and TypeScript, based in Portugal.
Technical co-founder and Tech Lead of **[SwissLII](https://www.swisslii.com)**, where we build AI products like
TalePod, Blogz, Aodit, Hopover and Hirivo.

This repo is my portfolio site, and a working sample of how I build frontends: server-first, fast, accessible, and
with content anyone can edit in Notion.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/desktop-dark.webp">
  <img alt="Portfolio home page on desktop" src="docs/screenshots/desktop-light.webp">
</picture>

<p>
  <img alt="Home page on mobile, dark theme" src="docs/screenshots/mobile-dark.webp" width="49%">
  <img alt="Projects carousel on mobile, dark theme" src="docs/screenshots/mobile-projects.webp" width="49%">
</p>

**Lighthouse (desktop, production):** Performance 99 · Accessibility 100 · Best Practices 100 · SEO 100 ·
LCP 0.9 s · CLS 0.002

## ✨ Highlights

- **Notion as the CMS.** Every word, photo, logo and PDF on the live site comes from one Notion page (the repo
  only keeps README/doc copies), and pages revalidate every 60 s.
- **Server Components + ISR.** Pages render on the server from typed, `zod`-validated data and are cached at the
  edge. Only small islands (nav, dock, carousels) ship JavaScript.
- **Built to stay up.** Rate limiting, retries and stale-if-error caching. If Notion is down, visitors keep seeing
  the last good page.
- **Stable media.** Notion's file links expire, so images and the resume PDF go through versioned proxies and are
  cached as immutable when fresh and the `v` matches; images are optimised with `sharp`, the PDF is served as uploaded.
- **Pixel-art design system** on MUI CSS variables: light/dark with no flash, hard shadows, self-hosted fonts.
- **Bilingual `/design` gallery** (English + Arabic RTL), OG images, JSON-LD, sitemap, and GA4 with Consent Mode.

## 🤖 AI-assisted, engineer-led

I build with AI coding agents the way I run them at SwissLII: I own the architecture, specs and design, the agent
implements in small pull requests, and every change goes through my review, automated code review, CI and a
preview deployment before it ships. Decisions like Notion as the CMS, ISR with stale-if-error, and versioned media
proxies are mine; the agent made them fast to build.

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

`@yasserzakywafaa/client-core` comes from GitHub Packages, so installing needs a GitHub token with
`read:packages` in `GITHUB_PACKAGES_TOKEN` (read by [`.npmrc`](.npmrc); set it on Vercel too):

```bash
export GITHUB_PACKAGES_TOKEN=<token with read:packages>
yarn install
cp .env.example .env.local   # set NOTION_TOKEN
yarn dev                     # http://localhost:1601
```

`yarn dev` needs `NOTION_TOKEN` to render the homepage; without it, a production build falls back to the
maintenance page. All variables are documented in
[`.env.example`](.env.example).

| Script | What |
| --- | --- |
| `yarn dev` | Dev server on port 1601 |
| `yarn build` / `yarn start` | Production build / serve |
| `yarn verify` | Typecheck + lint + tests |
| `yarn test` | Tests only ([live Notion options](docs/notion-content.md#tests-against-notion)) |

Deployed on Vercel from `master`; every pull request gets a preview (no indexing, no analytics).

## 📄 License

Code is [MIT](LICENSE). The site content (text, photos, logos, PDFs) lives in Notion and isn't covered; the bio above
and `docs/screenshots/` are static copies, maintained separately and not covered either.
