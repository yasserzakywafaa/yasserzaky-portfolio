import "server-only";

import { Client } from "@notionhq/client";

import { createLimiter } from "./notionLimiter";
import type { NotionReader } from "./notionSource";

export const DEFAULT_RESUME_PAGE_ID = "226cb2cdbd3d4145bf0fb3eacdfab63d";

export const notionEnv = () => ({
  token: process.env.NOTION_TOKEN?.trim() || undefined,
  pageId: process.env.NOTION_RESUME_PAGE_ID?.trim() || DEFAULT_RESUME_PAGE_ID,
  databaseIds: {
    work: process.env.NOTION_WORK_DB_ID?.trim() || undefined,
    projects: process.env.NOTION_PROJECTS_DB_ID?.trim() || undefined,
    languages: process.env.NOTION_LANGUAGES_DB_ID?.trim() || undefined,
    designs: process.env.NOTION_DESIGN_DB_ID?.trim() || undefined,
    agents: process.env.NOTION_AGENTS_DB_ID?.trim() || undefined,
    tools: process.env.NOTION_TOOLS_DB_ID?.trim() || undefined,
  },
});

/**
 * The instance-wide Notion gate (notionLimiter.ts): ~3 requests/s sustained with a burst of 20 (a full
 * read is ~32 calls), 4 in flight, and a shared pause on `rate_limited` that honours Retry-After.
 */
export const notionLimiter = createLimiter({ ratePerSec: 3, burst: 20, concurrency: 4 });

/** Notion endpoints the site uses, each call routed through the limiter. */
export type LimitedNotion = NotionReader & { blocks: NotionReader["blocks"] & { retrieve: Client["blocks"]["retrieve"] } };

let client: { token: string; reader: LimitedNotion } | null = null;

/** Notion client from NOTION_TOKEN; throws when it is not configured (the site has no other content source). */
export const notionClient = (): LimitedNotion => {
  const { token } = notionEnv();
  if (!token) throw new Error("NOTION_TOKEN is not set; the portfolio has no content without Notion.");
  if (client?.token === token) return client.reader;
  // Per-call timeout (typical call ~200-400 ms; a stuck one fails fast). Retries (429 with Retry-After,
  // one for timeouts/5xx) are done by the limiter so they are throttled too, not by the SDK.
  const raw = new Client({ auth: token, timeoutMs: 2_500, retry: false });
  const gate = <A, R>(fn: (args: A) => Promise<R>) => (args: A) => notionLimiter.run(() => fn(args));
  const reader: LimitedNotion = {
    pages: { retrieve: gate(raw.pages.retrieve.bind(raw.pages)) },
    blocks: { children: { list: gate(raw.blocks.children.list.bind(raw.blocks.children)) }, retrieve: gate(raw.blocks.retrieve.bind(raw.blocks)) },
    databases: { retrieve: gate(raw.databases.retrieve.bind(raw.databases)) },
    dataSources: { query: gate(raw.dataSources.query.bind(raw.dataSources)) },
  } as LimitedNotion;
  client = { token, reader };
  return reader;
};
