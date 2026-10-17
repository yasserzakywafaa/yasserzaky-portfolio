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
| `NOTION_TOKEN` | **Required.** Notion internal-integration token (read-only, shared with the Resume page). Notion is the only content source: builds fail without it |
| `NOTION_RESUME_PAGE_ID` | Optional. Root Resume page (default `226cb2cdbd3d4145bf0fb3eacdfab63d`) |
| `NOTION_WORK_DB_ID` / `NOTION_PROJECTS_DB_ID` / `NOTION_LANGUAGES_DB_ID` | Optional overrides; by default the databases are discovered from the page's `child_database` blocks |
| `REVALIDATE_SECRET` | Secret for `POST /api/revalidate` (on-demand refresh). Endpoint returns 503 when unset |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Optional. Email shown on the maintenance page (Notion is down then, so it can't come from Notion) |

Boilerplate routes (auth, dashboard, AI, email, n8n) use the variables in `.env.example`; the portfolio page does not need them.

## Content: 100% Notion

Everything on the page comes from the Notion page "Yasser Zaky - Resume". There is no snapshot and no
hardcoded resume text in code: anything missing in Notion is simply not rendered. Fix gaps in Notion, not here.

| UI | Notion source |
| --- | --- |
| Name | Page title before " - " (`Yasser Zaky - Resume`) |
| Avatar (`/avatar`) | Page icon (image). Proxied: static + ISR 1h, fresh signed URL on each regeneration |
| Headline / About | First H2 / first paragraph after it |
| Email, location | Callout containing an email; 📌 / 📍 callout |
| LinkedIn / GitHub | Any `linkedin.com/in/…` / `github.com/…` link on the page; 🌐 callout link = website |
| Status pill, focus chips, contact note | 🟢 callout, 🏷️ callout (comma-separated), 💬 callout |
| Resume buttons (`/resume`, `/resume/plain`) | 1st / 2nd PDF file block. Label = caption, else the wrapping callout text, else file name |
| Work | "Work Experiences" DB: Name, Job Title, Location, Start Date (range), URL, Multi-select; **bullets in the row body** = highlights |
| Projects | "Projects" DB: Name, Job Title, Description, URL, Multi-select; optional `Featured` (checkbox), `Order` (number). `Featured` = one large card, the rest = compact cards |
| Logos (`/logo/<rowId>`) | Work + project rows: page icon (image) → cover → favicon/apple-touch-icon of the row URL. Projects without any → initials monogram; work rows without any → no avatar. Proxied: prerendered, ISR 1h, normalised to WebP (≤256px) with sharp, so `next/image` runs `unoptimized` (one cached request per logo) |
| Skills | Bullets under the "Technical Skills" H2 (`Group: a, b, c`) |
| Education | Callouts under "Education": text = degree, first child paragraph = school, date mention, 📍 location, bullets |
| Languages | "Languages" DB: Skill, Level (⭐), optional `Proficiency` |

The 📞 phone callout and the Hobbies DB are never read.

### ISR and failure handling

`getResume()` (server-only) reads Notion with `@notionhq/client`, validates with zod (`schema.ts`) and maps with
`mapResume()`. The read is wrapped in `unstable_cache` (`revalidate: 3600`, tag `resume`); the page is static + ISR 1h,
no client polling. There is no fallback content:

- **Build**: a Notion error fails the build, so the previous deployment stays live.
- **ISR / on-demand revalidation**: the regeneration throws and Next keeps serving the last good page.
- **No good page at all**: `(portfolio)/error.tsx` renders the "Under maintenance" page.

On-demand refresh (stale-while-revalidate, e.g. from a Notion/n8n automation):

```bash
curl -X POST "https://<host>/api/revalidate?secret=$REVALIDATE_SECRET"   # or header x-revalidate-secret
```

Resume PDFs: `/resume` (inline) and `/resume?download=1` (attachment) fetch a fresh signed URL from Notion and
stream the file with `s-maxage=1800`, so the CDN answers most requests.

### Tests

```bash
yarn typecheck && yarn test                       # reader + mapper against recorded Notion API responses
NOTION_LIVE=1 NOTION_TOKEN=... yarn test          # also reads real Notion
NOTION_RECORD=1 NOTION_TOKEN=... yarn test        # re-record __tests__/fixtures/notion-recording.json (sanitised)
```
