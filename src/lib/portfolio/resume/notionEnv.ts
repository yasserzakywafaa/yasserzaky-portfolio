import "server-only";

import { Client } from "@notionhq/client";

export const DEFAULT_RESUME_PAGE_ID = "226cb2cdbd3d4145bf0fb3eacdfab63d";

export const notionEnv = () => ({
  token: process.env.NOTION_TOKEN?.trim() || undefined,
  pageId: process.env.NOTION_RESUME_PAGE_ID?.trim() || DEFAULT_RESUME_PAGE_ID,
  databaseIds: {
    work: process.env.NOTION_WORK_DB_ID?.trim() || undefined,
    projects: process.env.NOTION_PROJECTS_DB_ID?.trim() || undefined,
    languages: process.env.NOTION_LANGUAGES_DB_ID?.trim() || undefined,
  },
});

/** Notion client from NOTION_TOKEN; throws when it is not configured (the site has no other content source). */
export const notionClient = () => {
  const { token } = notionEnv();
  if (!token) throw new Error("NOTION_TOKEN is not set; the portfolio has no content without Notion.");
  // Per-call timeout (typical call ~200-400 ms; a stuck one fails fast so the whole read can be retried)
  // + one quick retry on 429/5xx; the whole read is capped at 8 s (getResume.ts).
  return new Client({ auth: token, timeoutMs: 2_500, retry: { maxRetries: 1, initialRetryDelayMs: 300, maxRetryDelayMs: 1_000 } });
};
