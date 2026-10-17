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
| `NOTION_TOKEN` | Notion internal-integration token (read-only, shared with the Resume page). Enables live content; without it the committed snapshot is served |
| `NOTION_RESUME_PAGE_ID` | Optional. Root Resume page (default `226cb2cdbd3d4145bf0fb3eacdfab63d`) |
| `NOTION_WORK_DB_ID` / `NOTION_PROJECTS_DB_ID` / `NOTION_LANGUAGES_DB_ID` | Optional overrides; by default the databases are discovered from the page's `child_database` blocks |
| `REVALIDATE_SECRET` | Secret for `POST /api/revalidate` (on-demand refresh). Endpoint returns 503 when unset |

Boilerplate routes (auth, dashboard, AI, email, n8n) use the variables in `.env.example`; the portfolio page does not need them.

## Content

### Live Notion + ISR

`getResume()` (server-only) reads Notion when `NOTION_TOKEN` is set:

1. Fetches the Resume page blocks: heading + summary, contact callouts, **Education** callouts (degree, school, dates, 📍 location, notes) and the **Technical Skills** list.
2. Discovers the `Work`, `Projects` and `Languages` databases from nested `child_database` blocks (Hobbies is ignored) and queries them (Notion API `2025-09-03`, data sources).
3. Validates the raw shape with zod (`schema.ts`), the same shape as `notion-snapshot.json`, then maps it with `mapNotionSnapshot()`.

The read is wrapped in `unstable_cache` (`revalidate: 3600`, tag `resume`); the page stays static (ISR 1h), no client polling.
If the token is missing, the API call fails, or validation fails, it logs a warning and serves the committed snapshot. A failed read is never cached.
The "How this site is built" panel shows `Notion (live)` vs `Notion snapshot` and when the page was last regenerated.
Images from Notion are ignored; the avatar is the local `public/` file.

On-demand refresh (e.g. from a Notion/n8n automation):

```bash
curl -X POST "https://<host>/api/revalidate?secret=$REVALIDATE_SECRET"   # or header x-revalidate-secret
```

### Tests

```bash
yarn typecheck && yarn test                 # mapper + Notion reader against a fake API
NOTION_LIVE=1 NOTION_TOKEN=... yarn test    # also reads real Notion and checks it maps identically to the snapshot
```

### Data files

Content comes from the Notion page "Yasser Zaky - Resume" (Work Experiences, Projects, Languages databases, education, skills).
`notion-snapshot.json` stores raw Notion values; `mapNotionSnapshot.ts` strips emoji prefixes and normalises them.
`cv-supplement.json` fills gaps not yet in Notion (Swissli role, role highlights, working skills) — delete entries once Notion has them.
