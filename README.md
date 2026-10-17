# yasserzaky-portfolio

Personal portfolio of **Yasser Zaky** (Senior Frontend Engineer). Built with the Next.js App Router on top of
[`nextjs-api-boilerplate`](https://github.com/yasserzakywafaa/nextjs-api-boilerplate), with content from Notion.

The site is meant to be its own proof of Next.js work: the home page is a static Server Component with ISR (1h),
self-hosted Geist, MUI CSS-variable light/dark theme (no flash), OG image, sitemap and JSON-LD.

## What's where

| Path | What |
| --- | --- |
| `src/app/(portfolio)/` | Portfolio route group: `/` page, layout (theme script + provider), CSS, `opengraph-image` |
| `src/components/portfolio/` | Sections (server components) + small client islands (app bar, dock, reveal-on-scroll, live vitals) |
| `src/lib/portfolio/resume/` | Data layer: `getResume()` → typed `Resume`, normalisers, Notion snapshot + CV gap-fill fixtures |
| `src/lib/portfolio/theme/` | Portfolio theme (boilerplate tokens + teal accent `#0E7C86` / `#3CC6CF`) |
| `src/app/(app)/` | Original boilerplate routes (home moved to `/home`, about, contact, login, register, dashboard) |
| `src/app/api/v1/` | Original boilerplate API route handlers |

Boilerplate docs: [`README-BOILERPLATE.md`](README-BOILERPLATE.md).

## Develop

```bash
export GITHUB_PACKAGES_TOKEN=...   # read:packages, for @yasserzakywafaa/* packages
yarn install
yarn dev                           # http://localhost:1601
# or: yarn build && yarn start -p 1601
```

## Environment variables

| Var | Needed for |
| --- | --- |
| `GITHUB_PACKAGES_TOKEN` | Installing `@yasserzakywafaa/client-core` and `server-core` from GitHub Packages (`.npmrc`) |
| `NEXT_PUBLIC_APP_URL` | Canonical URL for metadata, sitemap, JSON-LD (defaults to `http://localhost:1601`) |
| `NOTION_TOKEN` | *Planned.* Live Notion source for `getResume()`; until then the page reads the snapshot in `src/lib/portfolio/resume/fixtures/` |

Boilerplate routes (auth, dashboard, AI, email, n8n) use the variables in `.env.example`; the portfolio page does not need them.

## Content

Content comes from the Notion page "Yasser Zaky - Resume" (Work Experiences, Projects, Languages databases, education, skills).
`notion-snapshot.json` stores raw Notion values; `mapNotionSnapshot.ts` strips emoji prefixes and normalises them.
`cv-supplement.json` fills gaps not yet in Notion (Swissli role, role highlights, working skills) — delete entries once Notion has them.
