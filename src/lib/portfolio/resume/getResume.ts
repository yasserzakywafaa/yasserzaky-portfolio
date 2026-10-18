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

/**
 * In-flight read shared by everything that asks while it is running: generateMetadata and the page
 * (which Next may render in separate passes, so React `cache` alone doesn't dedupe them) and visitors
 * arriving at the same moment. Cleared as soon as it settles, so it never serves anything older than the
 * read itself: every new request after that reads Notion again. Halves Notion calls per visit, which
 * matters with Notion's ~3 requests/second limit (a full read is ~30 calls).
 */
let inflight: Promise<RawResume> | null = null;

/** One uncached Notion read, validated by zod. Throws on any Notion error, invalid page or timeout. */
export const fetchRawResume = (): Promise<RawResume> => {
  if (inflight) return inflight;
  const { pageId, databaseIds } = notionEnv();
  const started = Date.now();
  const read = withDeadline(fetchRawResumeFromNotion(notionClient(), { pageId, databaseIds }), NOTION_DEADLINE_MS)
    .then((raw) => {
      console.info(`[resume] Notion read ok in ${Date.now() - started}ms`);
      return raw;
    })
    .finally(() => {
      if (inflight === read) inflight = null;
    });
  inflight = read;
  return read;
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
