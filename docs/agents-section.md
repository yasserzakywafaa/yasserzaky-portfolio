# "AI agents & automation" section (Notion → site)

Shows the agentic work (agents, scheduled workflows, automations) on the home page, right after **About** and
before **Work experience**, as a horizontal carousel of cards (Swiper). Like everything else, it comes only from
Notion: no text or logo lives in code, and nothing renders until the Notion page has published rows. A page with no
agents database looks exactly as before.

## Notion setup (on the Resume page)

1. **Optional heading.** Add an H2 whose text contains "agent" (e.g. `AI Agents & Automation`) and, right under it,
   one paragraph. The H2 becomes the section title and the paragraph the intro. Without the H2, the database title
   is used as the title (no intro).
2. **Agents database.** A database on the Resume page whose title contains "agent". The site discovers it like the
   other databases; set `NOTION_AGENTS_DB_ID` to override discovery.

   | Property | Type | Used for |
   | --- | --- | --- |
   | `Name` | Title | Card title (required) |
   | `Type` | Select | Small label, e.g. "Scheduled agent", "Workflow" |
   | `Description` | Text | What it does |
   | `Schedule` | Text (or Select) | "Runs" line, e.g. `Daily 07:00` |
   | `Outcome` | Text | "Result" line |
   | `URL` | URL | Makes the whole card a link (repo, demo, write-up) |
   | `Tools` | Multi-select | Tool chips; tools with an icon (see 3) also show in the card's logo row (falls back to `Multi-select`) |
   | `Published` | Checkbox | Unticked rows are hidden. If the property doesn't exist, every row shows |
   | `Order` | Number | Ascending; rows without one go last, oldest first |

   Every property except `Name` is optional; a missing one is simply not shown. Emoji at the start of text values is
   stripped, like the other sections. Page bodies of the rows are not read (no extra Notion calls).
3. **AI Tools database (icons).** A database on the Resume page whose title contains "tool" (override:
   `NOTION_TOOLS_DB_ID`), one row per tool: `Name` (title) and `URL`. A card's `Tools` tag is matched to the row with
   the same name (case-insensitive; `NextJS` = `Next.js` etc.). The icon is the row's **page icon** if you upload one,
   else its cover, else the **favicon of `URL`**, served through the same `/logo/<id>` proxy as work and project logos
   (WebP, cached at the CDN, refreshed with the other Notion files). A tool without a row, icon or reachable favicon is
   still listed as a chip, just without a logo. Add a tool once here and every card that tags it gets the icon.

The page refreshes from Notion about every minute (ISR), so a new row appears shortly after it is published.

## Carousel

`CardCarousel.tsx` is a small client island around server-rendered cards: Swiper (`swiper/react`, core + Free Mode
CSS, Keyboard + A11y + Mousewheel + FreeMode modules), `slidesPerView: "auto"` with fixed card widths (86% on phones,
312px from `sm`), so the slides are laid out before hydration (no layout shift). Arrow buttons sit under the cards and
hide when every card fits; arrow keys work while the carousel is on screen; horizontal trackpad swipes move the cards
(`forceToAxis`, so vertical scrolling still scrolls the page). Under `prefers-reduced-motion` slides move instantly
and Free Mode has no momentum. The same component, with `rows={2}`, renders the two project carousels.

## Code map

| File | Role |
| --- | --- |
| `src/lib/portfolio/resume/notionSource.ts` | Finds the H2 and the agents and tools databases, reads rows (`agentRow`, `toolRow`) |
| `src/lib/portfolio/resume/schema.ts` | `rawAgentSchema`, `rawToolSchema`, `rawAgentsSectionSchema` (zod) |
| `src/lib/portfolio/resume/mapResume.ts` | `Resume.agents` = `{ section, items }`; each tool resolved to `{ name, icon, url }` |
| `src/lib/portfolio/resume/favicon.ts`, `fileManifest.ts` | Tool favicons and icon files, so `/logo/<toolId>` serves them |
| `src/components/portfolio/Agents.tsx` | Server component: pixel-style cards with a logo row and tool chips |
| `src/components/portfolio/CardCarousel.tsx` | Client island: Swiper carousel |
| `src/app/(portfolio)/page.tsx` | Renders it after About and adds an "Agents" nav link when there are rows |
| `src/lib/portfolio/resume/__tests__/agents.test.ts` | Reader + mapper tests against the recorded page |

The raw-read cache key was bumped (`resume-raw-v7`) because the raw shape gained `agents` and `tools`; the mapper
also tolerates older cached copies without them.
