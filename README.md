# yasserzaky-portfolio

Personal portfolio site. Built with the Next.js App Router on top of
[`nextjs-api-boilerplate`](https://github.com/yasserzakywafaa/nextjs-api-boilerplate); **all content comes from Notion**
(no names, text, photos, logos or PDFs live in this repo).

The site is meant to be its own proof of Next.js work: the home page is a Server Component rendered per request from
live Notion data, self-hosted Geist, MUI CSS-variable light/dark theme (no flash), OG image, sitemap and JSON-LD.

## What's where

| Path | What |
| --- | --- |
| `src/app/(portfolio)/` | Portfolio route group: `/` page, layout (theme script + provider), CSS, `opengraph-image` |
| `src/components/portfolio/` | Sections (server components) + small client islands (app bar, dock, reveal-on-scroll) |
| `src/lib/portfolio/resume/` | Data layer: Notion reader → zod → `mapResume()` → typed `Resume` (`getResume()`), plus Notion file proxies |
| `src/lib/portfolio/theme/` | Portfolio theme (boilerplate tokens + CV yellow accent `#FDB94D` / ink `#975D02`, pixel-art 0-radius + hard shadows) |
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
| `NOTION_TOKEN` | **Required at runtime.** Notion internal-integration token (read-only, shared with the Resume page). Notion is the only content source; the build does not need it (pages are dynamic) |
| `NOTION_RESUME_PAGE_ID` | Optional. Root Resume page (default `226cb2cdbd3d4145bf0fb3eacdfab63d`) |
| `NOTION_WORK_DB_ID` / `NOTION_PROJECTS_DB_ID` / `NOTION_LANGUAGES_DB_ID` | Optional overrides; by default the databases are discovered from the page's `child_database` blocks |

Boilerplate routes (auth, dashboard, AI, email, n8n) use the variables in `.env.example`; the portfolio page does not need them.

## Content: 100% Notion

Everything on the page comes from the Notion Resume page (`NOTION_RESUME_PAGE_ID`). There is no snapshot and no
hardcoded content in code or `public/` (only UI chrome: the YZ app icons, UI icons, the maintenance illustration):
anything missing in Notion is simply not rendered. Fix gaps in Notion, not here. The recorded Notion responses under
`__tests__/fixtures` are test-only and never bundled.

| UI | Notion source |
| --- | --- |
| Name | Page title before " - " (e.g. `Jane Doe - Resume`) |
| Avatar (`/avatar?v=…`) | Page icon (image). Proxied with a fresh signed URL, normalised to a 464px WebP |
| Headline / About | First H2 / first paragraph after it |
| Email, location | Callout containing an email; 📌 / 📍 callout |
| LinkedIn / GitHub | Any `linkedin.com/in/…` / `github.com/…` link on the page; 🌐 callout link = website |
| Status pill, focus chips, contact note | 🟢 callout, 🏷️ callout (comma-separated), 💬 callout |
| Resume buttons (`/resume?v=…`, `/resume/plain?v=…`) | 1st / 2nd PDF file block. Label = caption, else the wrapping callout text, else file name |
| Work | "Work Experiences" DB: Name, Job Title, Location, Start Date (range), URL, Multi-select; **bullets in the row body** = highlights |
| Projects | "Projects" DB: Name, Job Title, Description, URL, Multi-select; optional `Featured` (checkbox), `Order` (number). `Featured` = one large card, the rest = compact cards |
| Logos (`/logo/<rowId>?v=…`) | Work + project rows: page icon (image) → cover → favicon/apple-touch-icon of the row URL (discovered by the proxy, not on the page request). Rows without any → no logo; an unreachable image → initials monogram. Normalised to WebP (≤256px) with sharp, so `next/image` runs `unoptimized` |
| Skills | Bullets under the "Technical Skills" H2 (`Group: a, b, c`) |
| Education | Callouts under "Education": text = degree, first child paragraph = school, date mention, 📍 location, bullets |
| Languages | "Languages" DB: Skill, Level (⭐), optional `Proficiency` |

The 📞 phone callout and the Hobbies DB are never read.

### Live rendering, caching and failure handling

`getResume()` (server-only) reads Notion with `@notionhq/client` on **every request** (no ISR, no data cache;
`connection()` makes the page dynamic), validates with zod (`schema.ts`) and maps with `mapResume()`. React `cache`
dedupes the read between `generateMetadata` and the page. An edit in Notion is live on the next page load.

- **Timeouts**: 2.5 s per Notion call (one retry on 429/5xx), one retry of the whole read on a transient error, and an 8 s ceiling overall.
- **Notion down / too slow**: the page redirects to `/maintenance`, which `src/proxy.ts` serves with
  `503` + `Retry-After: 120` + `noindex` + `no-store`, so search engines keep the last indexed page.
- **Build**: does not touch Notion, so a Notion outage can't fail a deploy.

Notion file proxies (`/avatar`, `/logo/<id>`, `/resume`, `/resume/plain`): Notion's signed file URLs expire, so
the page never links them. It links `?v=<version>`, a short hash of the file's identity (Notion file path without the
signature, or the external URL / row URL). A request whose `v` matches the current file is served
`public, max-age=31536000, immutable`; replacing a file in Notion changes `v` on the next render, so updates are
instant and visitors almost never reach Notion for images. Requests without `v` (or with a stale one) get the
current file with `s-maxage=60`. `?download=1` on the resume routes forces a download.

### Tests

```bash
yarn typecheck && yarn test                       # reader + mapper against recorded Notion API responses
NOTION_LIVE=1 NOTION_TOKEN=... yarn test          # also reads real Notion
NOTION_RECORD=1 NOTION_TOKEN=... yarn test        # re-record __tests__/fixtures/notion-recording.json (sanitised)
```
