import "server-only";

import { Client } from "@notionhq/client";
import { unstable_cache } from "next/cache";
import { cache } from "react";

import cvSupplement from "./fixtures/cv-supplement.json";
import notionSnapshot from "./fixtures/notion-snapshot.json";
import { mapNotionSnapshot } from "./mapNotionSnapshot";
import { fetchRawResumeFromNotion } from "./notionSource";
import { rawResumeSchema, type RawResume } from "./schema";
import type { Resume } from "./types";
import { SITE } from "../site";

export const RESUME_CACHE_TAG = "resume";
export const RESUME_REVALIDATE_SECONDS = SITE.revalidateSeconds;
const DEFAULT_PAGE_ID = "226cb2cdbd3d4145bf0fb3eacdfab63d";

const env = () => ({
  token: process.env.NOTION_TOKEN?.trim() || undefined,
  pageId: process.env.NOTION_RESUME_PAGE_ID?.trim() || DEFAULT_PAGE_ID,
  databaseIds: {
    work: process.env.NOTION_WORK_DB_ID?.trim() || undefined,
    projects: process.env.NOTION_PROJECTS_DB_ID?.trim() || undefined,
    languages: process.env.NOTION_LANGUAGES_DB_ID?.trim() || undefined,
  },
});

/**
 * Live Notion read, cached in the Next data cache for 1h and tagged "resume"
 * (POST /api/revalidate purges it). Throws on failure so a bad read is never cached.
 */
const getLiveRaw = unstable_cache(
  async (pageId: string): Promise<RawResume> => {
    const { token, databaseIds } = env();
    if (!token) throw new Error("NOTION_TOKEN not set");
    const notion = new Client({ auth: token, timeoutMs: 10_000 });
    return fetchRawResumeFromNotion(notion, { pageId, databaseIds });
  },
  ["resume-notion-v1"],
  { revalidate: RESUME_REVALIDATE_SECONDS, tags: [RESUME_CACHE_TAG] },
);

const snapshotResume = (renderedAt: Date): Resume => {
  const raw = rawResumeSchema.parse(notionSnapshot);
  return mapNotionSnapshot(raw, cvSupplement, {
    source: "notion-snapshot",
    fetchedAt: raw._meta.snapshotAt,
    renderedAt,
  });
};

/**
 * Single entry point for resume content. Server-only.
 * - NOTION_TOKEN set: live Notion (cached 1h, tag "resume"), validated with zod.
 * - Token missing, Notion error or invalid data: committed snapshot, with a warning. The site never breaks.
 */
export const getResume = cache(async (): Promise<Resume> => {
  const renderedAt = new Date();
  const { token, pageId } = env();
  if (!token) return snapshotResume(renderedAt);

  try {
    const raw = await getLiveRaw(pageId);
    return mapNotionSnapshot(raw, cvSupplement, {
      source: "notion-live",
      fetchedAt: raw._meta.snapshotAt,
      renderedAt,
    });
  } catch (error) {
    console.warn(
      "[resume] Live Notion read failed, serving committed snapshot:",
      error instanceof Error ? error.message : error,
    );
    return snapshotResume(renderedAt);
  }
});
