import "server-only";

import { cache } from "react";

import cvSupplement from "./fixtures/cv-supplement.json";
import notionSnapshot from "./fixtures/notion-snapshot.json";
import { mapNotionSnapshot } from "./mapNotionSnapshot";
import type { Resume } from "./types";

/**
 * Single entry point for resume content. Server-only.
 *
 * Today: reads a typed snapshot of the Notion "Yasser Zaky - Resume" page (+ CV gap-fillers).
 * Next:  when NOTION_TOKEN is set, read the same page/databases with @notionhq/client,
 *        feed the rows through the same normalisers, and let ISR (`revalidate` on the page)
 *        plus `revalidateTag("resume")` from a webhook keep it fresh. Callers do not change.
 */
export const getResume = cache(async (): Promise<Resume> => {
  // if (process.env.NOTION_TOKEN) return fetchResumeFromNotion(); // TODO: live source
  return mapNotionSnapshot(notionSnapshot, cvSupplement, new Date());
});
