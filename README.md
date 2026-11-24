# yasserzaky-portfolio

Personal portfolio site. Built with the Next.js App Router on top of
[`nextjs-api-boilerplate`](https://github.com/yasserzakywafaa/nextjs-api-boilerplate); **all content comes from Notion**
(no names, text, photos, logos or PDFs live in this repo).

The site is meant to be its own proof of Next.js work: the home page is a Server Component rendered from
Notion data with ISR (60 s), self-hosted Geist, MUI CSS-variable light/dark theme (no flash), OG image, sitemap and JSON-LD.

## What's where

| Path | What |
| --- | --- |
| `src/app/(portfolio)/` | Portfolio route group: `/` page, layout (theme script + provider), CSS, `opengraph-image` |
| `src/app/(portfolio)/design/` | `/design`: bilingual (EN + Arabic RTL) design samples, own `opengraph-image`; images via `/design-image/<rowId>/<en\|ar>/<n>` |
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
| `NOTION_TOKEN` | **Required at runtime.** Notion internal-integration token (read-only, shared with the Resume page). Notion is the only content source; a failed read at build does not fail the build |
| `NOTION_RESUME_PAGE_ID` | Optional. Root Resume page (default `226cb2cdbd3d4145bf0fb3eacdfab63d`) |
| `NOTION_WORK_DB_ID` / `NOTION_PROJECTS_DB_ID` / `NOTION_LANGUAGES_DB_ID` / `NOTION_DESIGN_DB_ID` | Optional overrides; by default the databases are discovered from the page's `child_database` blocks |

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
| `/design` intro | The H2 containing "Design" (title), its first English paragraph and first Arabic paragraph (rendered `dir="rtl" lang="ar"` in Cairo) |
| `/design` samples | "Design Samples" DB: Name, Product (select, groups the page), Format, Size (`1080×1080`, sets image width/height), Description, Arabic Description, `EN` / `AR` (files: one PNG per frame, a deck = several), Figma URL, Embed (checkbox: lazy Figma iframe, needs link sharing), Published (checkbox), Order. A row shows when it is Published and has at least one image; `/design` answers 404 while the page has neither the section nor a row |

The 📞 phone callout and the Hobbies DB are never read.

### ISR (60 s), caching and failure handling

`getResume()` (server-only) reads Notion with `@notionhq/client`, validates with zod (`schema.ts`) and maps with
`mapResume()`. The raw read is kept in the Next data cache (`unstable_cache`, 60 s, tag `resume`, one entry shared
by the page and OG image), and the page is ISR with `revalidate = 60`: visitors get the cached page
from the edge, and the first visit after 60 s regenerates it in the background. An edit in Notion is live within
about a minute.

- **Notion down during a regeneration**: the data cache returns the last good read (stale-if-error); if even that
  is missing, the render throws and Next keeps serving the last good page. Visitors never see an error.
- **Notion down at build** (no copy yet): the build does not fail; `/` is prerendered as a redirect to
  `/maintenance` (served by `src/proxy.ts` with `503` + `Retry-After: 120` + `noindex` + `no-store`) and
  regenerates from Notion on the first visit 60 s later.
- **Rate limit**: every Notion call in an instance goes through one limiter (`notionLimiter.ts`: burst 20, then
  3 requests/s, 4 in flight; a `rate_limited` answer pauses all calls for its Retry-After, then retries).
- **Timeouts**: 2.5 s per Notion call (one retry on timeout/5xx), one retry of the whole read on a transient
  error, 12 s ceiling overall. Concurrent reads in one instance share a single in-flight request.
- Favicons for rows without a Notion icon/cover are discovered inside the cached read; a row without any real
  logo shows no avatar.

Notion file proxies (`/avatar`, `/logo/<id>`, `/design-image/<id>/<lang>/<n>`, `/resume`, `/resume/plain`): Notion's signed file URLs expire
(~1 h), so the page never links them. It links `?v=<version>`, a short hash of the file's identity (Notion file path
without the signature, or the external/favicon URL). A request whose `v` matches is served
`public, max-age=31536000, immutable`; a change in Notion simply produces a new URL. Requests without `v` (or with a
stale one) get `s-maxage=60`. Behind the CDN, no image request calls Notion on its own:

- **File manifest** (`fileManifest.ts`, Vercel Runtime Cache): every file's URL + version + parsed expiry
  (`X-Amz-Date`/`X-Amz-Expires` or Notion's `expiry_time`). Re-written for free whenever the page's 60 s ISR
  refresh reads Notion. Never used past 50 min of issue (or 5 min before the earliest expiry); then ONE refresh
  runs (shared in-flight promise per instance + a short lock entry so other instances wait for it). The refresh
  is light: page + work/projects/design data sources + PDF blocks (~6 calls), not one call per image.
- **Bytes** (`assetCache.ts`, Runtime Cache, items < 1.4 MB): the processed image/PDF per file. A CDN miss with a
  known `v` is answered from it with no Notion or S3 call; if Notion or the image host fails, the last good bytes
  are served with `s-maxage=60`. Only with nothing stored does a proxy answer `503 no-store`.

### Tests

```bash
yarn typecheck && yarn test                       # reader + mapper against recorded Notion API responses
NOTION_LIVE=1 NOTION_TOKEN=... yarn test          # also reads real Notion
NOTION_RECORD=1 NOTION_TOKEN=... yarn test        # re-record __tests__/fixtures/notion-recording.json (sanitised)
```
