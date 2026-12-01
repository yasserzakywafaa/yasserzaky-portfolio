# "AI agents & automation" section (Notion → site)

Shows the agentic work (agents, scheduled workflows, automations) on the home page, between **Projects** and
**Design**. Like everything else, it comes only from Notion: no text lives in code, and nothing renders until the
Notion page has published rows. A page with no agents database looks exactly as before.

## Notion setup (on the Resume page)

1. **Optional heading.** Add an H2 whose text contains "agent" (e.g. `AI Agents & Automation`) and, right under it,
   one paragraph. The H2 becomes the section title and the paragraph the intro. Without the H2, the database title
   is used as the title (no intro).
2. **Inline database.** Add an inline database on the Resume page whose title contains "agent". The site discovers
   it like the other databases; set `NOTION_AGENTS_DB_ID` to override discovery. The integration that reads the
   Resume page must have access to it (inline databases on the page inherit that).

   | Property | Type | Used for |
   | --- | --- | --- |
   | `Name` | Title | Card title (required) |
   | `Type` | Select | Small label, e.g. "Scheduled agent", "Workflow" |
   | `Description` | Text | What it does |
   | `Schedule` | Text (or Select) | "Runs" line, e.g. `Daily 07:00` |
   | `Outcome` | Text | "Result" line |
   | `URL` | URL | Makes the whole card a link (repo, demo, write-up) |
   | `Tools` | Multi-select | Chips: SDKs, models, services (falls back to `Multi-select`) |
   | `Published` | Checkbox | Unticked rows are hidden. If the property doesn't exist, every row shows |
   | `Order` | Number | Ascending; rows without one go last, oldest first |

   Every property except `Name` is optional; a missing one is simply not shown. Emoji at the start of text values is
   stripped, like the other sections. Page bodies of the rows are not read (no extra Notion calls).

The page refreshes from Notion about every minute (ISR), so a new row appears shortly after it is published.

## Code map

| File | Role |
| --- | --- |
| `src/lib/portfolio/resume/notionSource.ts` | Finds the H2 and database, reads rows (`agentRow`) |
| `src/lib/portfolio/resume/schema.ts` | `rawAgentSchema`, `rawAgentsSectionSchema` (zod) |
| `src/lib/portfolio/resume/mapResume.ts` | `Resume.agents` = `{ section, items }` (published, ordered) |
| `src/components/portfolio/Agents.tsx` | Server component: pixel-style cards |
| `src/app/(portfolio)/page.tsx` | Renders it after Projects and adds an "Agents" nav link when there are rows |
| `src/lib/portfolio/resume/__tests__/agents.test.ts` | Reader + mapper tests against the recorded page |

The raw-read cache key was bumped (`resume-raw-v7`) because the raw shape gained `agents`; the mapper also tolerates
older cached copies without it.
