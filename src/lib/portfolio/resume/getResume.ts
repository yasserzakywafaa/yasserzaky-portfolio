import "server-only";

import { connection } from "next/server";
import { cache } from "react";

import { mapResume } from "./mapResume";
import { notionClient, notionEnv } from "./notionEnv";
import { fetchRawResumeFromNotion } from "./notionSource";
import type { RawResume } from "./schema";
import type { Resume } from "./types";

/**
 * Hard ceiling for one full Notion read (all page blocks + databases). Each Notion HTTP call also has
 * its own timeout and at most one retry (notionEnv.ts); past this deadline the visitor gets the
 * maintenance page instead of waiting.
 */
export const NOTION_DEADLINE_MS = 8000;

const withDeadline = <T,>(work: Promise<T>, ms: number): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Notion read exceeded ${ms}ms`)), ms);
  });
  return Promise.race([work, deadline]).finally(() => clearTimeout(timer));
};

/** One uncached Notion read, validated by zod. Throws on any Notion error, invalid page or timeout. */
export const fetchRawResume = (): Promise<RawResume> => {
  const { pageId, databaseIds } = notionEnv();
  return withDeadline(fetchRawResumeFromNotion(notionClient(), { pageId, databaseIds }), NOTION_DEADLINE_MS);
};

/**
 * Single entry point for resume content. Server-only, Notion is the only source, read live on every
 * request (no data cache, no ISR): `connection()` opts the caller into dynamic rendering, and React
 * `cache` dedupes the read between generateMetadata and the page within one request.
 * Throws on failure; the page turns that into the 503 maintenance page (see page.tsx).
 */
export const getResume = cache(async (): Promise<Resume> => {
  await connection();
  const renderedAt = new Date();
  try {
    return mapResume(await fetchRawResume(), { renderedAt });
  } catch (error) {
    console.error("[resume] Notion read failed:", error instanceof Error ? error.message : error);
    throw error;
  }
});
