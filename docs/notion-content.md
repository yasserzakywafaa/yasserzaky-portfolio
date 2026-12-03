# Content model: 100% Notion

How each part of the site maps to the Notion Resume page. Edit Notion, not the code.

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
| Projects | "Projects" DB: Name, Job Title, Description, URL, Multi-select; optional `Featured` (checkbox), `Order` (number). `Featured` rows = large cards in their own carousel, the rest = compact cards; without the `Featured` property every project is a large card, so add it (unchecked) to get compact cards (both two rows deep when there are more than two) |
| Logos (`/logo/<rowId>?v=…`) | Work + project rows: page icon (image) → cover → favicon/apple-touch-icon of the row URL (discovered by the proxy, not on the page request). Rows without any → no logo; an unreachable image → initials monogram. Normalised to WebP (≤256px) with sharp, so `next/image` runs `unoptimized` |
| Skills | Bullets under the "Technical Skills" H2 (`Group: a, b, c`) |
| Education | Callouts under "Education": text = degree, first child paragraph = school, date mention, 📍 location, bullets |
| Languages | "Languages" DB: Skill, Level (⭐), optional `Proficiency` |
| `/design` intro | The H2 containing "Design" (title), its first English paragraph and first Arabic paragraph (rendered `dir="rtl" lang="ar"` in Cairo) |
| `/design` samples | "Design Samples" DB: Name, Product (select, groups the page), Format, Size (`1080×1080`, sets image width/height), Description, Arabic Description, `EN` / `AR` (files: one PNG per frame, a deck = several), Figma URL, Embed (checkbox: lazy Figma iframe, needs link sharing), Published (checkbox), Order. A row shows when it is Published and has at least one image; `/design` answers 404 while the page has neither the section nor a row |

The 📞 phone callout and the Hobbies DB are never read.

## Environment variables

| Var | Needed for |
| --- | --- |
| `NOTION_TOKEN` | **Required at runtime.** Notion internal-integration token (read-only, shared with the Resume page) |
| `NOTION_RESUME_PAGE_ID` | Optional. Root Resume page (default `226cb2cdbd3d4145bf0fb3eacdfab63d`) |
| `NOTION_WORK_DB_ID` / `NOTION_PROJECTS_DB_ID` / `NOTION_LANGUAGES_DB_ID` / `NOTION_DESIGN_DB_ID` / `NOTION_AGENTS_DB_ID` / `NOTION_TOOLS_DB_ID` | Optional overrides; by default the databases are discovered from the page's `child_database` blocks |

## Tests against Notion

```bash
yarn test                                         # recorded Notion responses (default, offline)
NOTION_LIVE=1 NOTION_TOKEN=... yarn test          # also reads real Notion
NOTION_RECORD=1 NOTION_TOKEN=... yarn test        # re-record __tests__/fixtures/notion-recording.json (sanitised)
```
