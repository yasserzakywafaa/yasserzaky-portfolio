import "server-only";

import { unstable_cache } from "next/cache";
import { cache } from "react";

import { resolveFavicons } from "./favicon";
import { mapResume } from "./mapResume";
import { notionClient, notionEnv } from "./notionEnv";
import { fetchRawResumeFromNotion } from "./notionSource";
import type { RawResume } from "./schema";
import type { Resume } from "./types";
import { SITE } from "../site";

export const RESUME_CACHE_TAG = "resume";
export const RESUME_REVALIDATE_SECONDS = SITE.revalidateSeconds;

/**
 * Notion read, cached in the Next data cache for 1h and tagged "resume"
 * (POST /api/revalidate purges it). Throws on failure, so a bad read is never cached.
 */
export const getRawResume = unstable_cache(
  async (pageId: string): Promise<RawResume> => {
    const { databaseIds } = notionEnv();
    const raw = await fetchRawResumeFromNotion(notionClient(), { pageId, databaseIds });
    return resolveFavicons(raw);
  },
  ["resume-notion-v3"],
  { revalidate: RESUME_REVALIDATE_SECONDS, tags: [RESUME_CACHE_TAG] },
);

/**
 * Single entry point for resume content. Server-only, Notion is the only source.
 * Failure handling (no snapshot):
 * - build time: the error propagates and the build fails, so the previous deployment stays live;
 * - ISR revalidation: the render throws and Next keeps serving the last good page;
 * - no good page at all: the (portfolio) error boundary renders the maintenance page.
 */
export const getResume = cache(async (): Promise<Resume> => {
  const renderedAt = new Date();
  try {
    const raw = await getRawResume(notionEnv().pageId);
    return mapResume(raw, { renderedAt });
  } catch (error) {
    console.error("[resume] Notion read failed:", error instanceof Error ? error.message : error);
    throw error;
  }
});
