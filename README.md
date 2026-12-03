# Yasser Zaky · Portfolio

**Live:** [yasserzaky.com](https://yasserzaky.com) · **Design work:** [yasserzaky.com/design](https://yasserzaky.com/design)

The source of my personal portfolio. I'm a **Senior Frontend Engineer** (React, TypeScript, Next.js, MUI) based in
Portugal, and the technical co-founder / Tech Lead of **[SwissLII](https://www.swisslii.com)** (Swiss Lab of
Intelligence & Innovation), where we build and run AI products such as TalePod, Blogz, Aodit, Hopover and Hirivo.

The site doubles as a working sample of how I build frontends: server-first, fast, accessible, and with content
that non-developers can edit.

## ✨ Highlights

- **Notion as the CMS.** Every word, photo, logo and PDF on the site comes from one Notion page and its databases.
  The repo holds no personal content; editing Notion updates the live site within about a minute.
- **Server Components + ISR (60 s).** The home page renders on the server from a validated, typed `Resume`
  object, then is cached at the edge. Only small "islands" (app bar, dock, carousels, consent bar) ship JS.
- **Resilient by design.** Rate-limited Notion client, timeouts and retries, stale-if-error caching, and a
  `503` maintenance page instead of a broken build when Notion is down.
- **Stable file URLs.** Notion's signed file links expire after about an hour, so avatars, logos, design images and
  the resume PDF are proxied, normalised with `sharp`, versioned (`?v=`) and cached as immutable.
- **Pixel-art design system** on MUI CSS variables: light/dark with no flash, 0-radius surfaces, hard offset
  shadows, a yellow accent taken from my CV, self-hosted Geist (and Cairo for Arabic).
- **Bilingual design gallery** at `/design` (English + Arabic RTL) with lazy Figma embeds.
- **SEO and privacy:** generated OG images, sitemap, robots, JSON-LD, previews kept out of search engines, and GA4
  with Consent Mode v2 on production only.

## 🤖 Built with AI, reviewed by me

Most of this codebase was written by my AI coding agent, working from my specs, design direction and feedback in
small pull requests. I acted as Tech Lead: I set the architecture (Notion as the CMS, Server Components with ISR,
versioned file proxies), reviewed every change, and ran code-quality passes like removing dead code, fixing the
lint and TypeScript setup, and adding CI. Automated reviews run on every pull request, and preview deployments let
me check each change before it reaches production.

## 🧱 Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Components, ISR, `proxy.ts`), React 19, TypeScript (strict) |
| UI | MUI 9 (CSS variables theme), Emotion, Swiper |
| Content | Notion API (`@notionhq/client`), `zod` validation |
| Media | `sharp` (WebP/PDF normalisation), `next/og` for Open Graph images |
| Platform | Vercel (ISR, Runtime Cache via `@vercel/functions`), GA4 via `@next/third-parties` |
| Quality | Vitest (recorded Notion responses), ESLint (`eslint-config-next`), `tsc --noEmit` |

## 🏗️ How it works

```mermaid
flowchart LR
  N[(Notion page + databases)] -->|"@notionhq/client<br/>rate limiter, retries"| R[notionSource.ts]
  R -->|zod schema| M[mapResume.ts]
  M -->|typed Resume| P["/ and /design<br/>Server Components, ISR 60 s"]
  R -->|file manifest| F["/avatar · /logo · /design-image · /resume<br/>proxies + sharp + Runtime Cache"]
  P --> V[Vercel edge cache]
  F --> V
```

1. `getResume()` reads the Notion page and its databases once per minute (shared data cache, tag `resume`).
2. The raw read is validated with `zod` (`schema.ts`) and mapped into a typed `Resume` (`mapResume.ts`).
3. Sections are Server Components that render straight from that object; anything missing in Notion is simply not
   rendered.
4. Files are linked through versioned proxy routes, never through Notion's expiring URLs.

## 📁 Project structure

| Path | What |
| --- | --- |
| `src/app/(portfolio)/` | `/` page, layout (theme script + provider), CSS, OG image, file proxy routes, `/maintenance` |
| `src/app/(portfolio)/design/` | `/design`: bilingual (EN + Arabic RTL) design samples, own OG image |
| `src/app/` (root) | Root layout (fonts, GA4), `not-found`, `manifest`, `robots`, `sitemap`, app icons |
| `src/components/portfolio/` | Sections (Server Components) and small client islands (app bar, dock, carousels, reveal-on-scroll) |
| `src/lib/portfolio/resume/` | Data layer: Notion reader, zod schema, mapper, file manifest and asset cache, tests |
| `src/lib/portfolio/theme/` | Base tokens + portfolio theme (CV yellow `#FDB94D` / ink `#975D02`, pixel-art chrome) |
| `src/lib/analytics/` | GA4 config, Consent Mode defaults, custom events |
| `src/proxy.ts` | Serves `/maintenance` with `503` + `Retry-After` |
| `docs/` | Feature notes: [AI agents section](docs/agents-section.md), [analytics](docs/analytics.md) |

## 🚀 Getting started

Requires Node.js 20.9+ and Yarn 1.

```bash
yarn install
cp .env.example .env.local   # then set NOTION_TOKEN
yarn dev                     # http://localhost:1601
```

Without `NOTION_TOKEN` the site still builds and runs, and `/` shows the maintenance page.

| Script | What |
| --- | --- |
| `yarn dev` | Dev server (Turbopack) on port 1601 |
| `yarn build` / `yarn start` | Production build / serve |
| `yarn typecheck` | `tsc --noEmit` |
| `yarn lint` | ESLint (`eslint-config-next`, core web vitals + TypeScript) |
| `yarn test` | Vitest against recorded Notion responses |
| `yarn check` | All three of the above |

## 🔐 Environment variables

| Var | Needed for |
| --- | --- |
| `NOTION_TOKEN` | **Required at runtime.** Notion internal-integration token (read-only, shared with the Resume page). A failed read at build does not fail the build |
| `NEXT_PUBLIC_APP_URL` | Canonical URL for metadata, sitemap, JSON-LD (defaults to `https://yasserzaky.com`) |
| `NOTION_RESUME_PAGE_ID` | Optional. Root Resume page (default `226cb2cdbd3d4145bf0fb3eacdfab63d`) |
| `NOTION_WORK_DB_ID` / `NOTION_PROJECTS_DB_ID` / `NOTION_LANGUAGES_DB_ID` / `NOTION_DESIGN_DB_ID` / `NOTION_AGENTS_DB_ID` / `NOTION_TOOLS_DB_ID` | Optional overrides; by default the databases are discovered from the page's `child_database` blocks |
| `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` | GA4 measurement id; loaded on the production deployment only |
| `NEXT_PUBLIC_ENV` | `production` enables custom GA4 events (theme toggle) |
| `GOOGLE_SITE_VERIFICATION` | Optional Search Console HTML-tag verification |

## 🗂️ Content model: 100% Notion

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
| Projects | "Projects" DB: Name, Job Title, Description, URL, Multi-select; optional `Featured` (checkbox), `Order` (number). `Featured` rows = large cards in their own carousel, the rest = compact cards (both two rows deep when there are more than two) |
| Logos (`/logo/<rowId>?v=…`) | Work + project rows: page icon (image) → cover → favicon/apple-touch-icon of the row URL (discovered by the proxy, not on the page request). Rows without any → no logo; an unreachable image → initials monogram. Normalised to WebP (≤256px) with sharp, so `next/image` runs `unoptimized` |
| Skills | Bullets under the "Technical Skills" H2 (`Group: a, b, c`) |
| Education | Callouts under "Education": text = degree, first child paragraph = school, date mention, 📍 location, bullets |
| Languages | "Languages" DB: Skill, Level (⭐), optional `Proficiency` |
| `/design` intro | The H2 containing "Design" (title), its first English paragraph and first Arabic paragraph (rendered `dir="rtl" lang="ar"` in Cairo) |
| `/design` samples | "Design Samples" DB: Name, Product (select, groups the page), Format, Size (`1080×1080`, sets image width/height), Description, Arabic Description, `EN` / `AR` (files: one PNG per frame, a deck = several), Figma URL, Embed (checkbox: lazy Figma iframe, needs link sharing), Published (checkbox), Order. A row shows when it is Published and has at least one image; `/design` answers 404 while the page has neither the section nor a row |

The 📞 phone callout and the Hobbies DB are never read.

## ⚡ ISR (60 s), caching and failure handling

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

## 🧪 Tests

```bash
yarn check                                        # typecheck + lint + tests (recorded Notion responses)
NOTION_LIVE=1 NOTION_TOKEN=... yarn test          # also reads real Notion
NOTION_RECORD=1 NOTION_TOKEN=... yarn test        # re-record __tests__/fixtures/notion-recording.json (sanitised)
```

## 🚢 Deployment

Deployed on Vercel from `master`; every pull request gets a preview deployment (`noindex`, no analytics).

## 📄 License

Code: [MIT](LICENSE). The site's content (text, photos, logos, PDFs) lives in Notion and is not covered by
this license.

## 📬 Contact

[LinkedIn](https://www.linkedin.com/in/yasserzakywafaa) · [GitHub](https://github.com/yasserzakywafaa) · [yasserzaky.com](https://yasserzaky.com) · [SwissLII](https://www.swisslii.com)
