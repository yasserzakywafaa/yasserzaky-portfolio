import "server-only";

import { unstable_cache } from "next/cache";
import { cache } from "react";

import { resolveFavicons } from "./favicon";
import { mapResume } from "./mapResume";
import { notionClient, notionEnv } from "./notionEnv";
import { fetchRawResumeFromNotion } from "./notionSource";
import type { RawResume } from "./schema";
import type { Resume } from "./types";

/**
 * Hard ceiling for one full Notion read (all page blocks + databases), including one retry of the whole
 * read on a transient error. Each Notion HTTP call also has its own short timeout and one 429/5xx retry
 * (notionEnv.ts). Past this deadline the read counts as failed (the last good copy keeps being served).
 */
export const NOTION_DEADLINE_MS = 8000;

const withDeadline = <T,>(work: Promise<T>, ms: number): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Notion read exceeded ${ms}ms`)), ms);
  });
  return Promise.race([work, deadline]).finally(() => clearTimeout(timer));
};

/** Leave this much of the deadline for the retry of a failed first attempt. */
const RETRY_HEADROOM_MS = 3000;

/** Notion errors worth one whole-read retry: timeouts, rate limits, 5xx, network errors. Not auth, not-found or bad data. */
const PERMANENT = new Set(["unauthorized", "restricted_resource", "object_not_found", "validation_error", "invalid_request", "invalid_json"]);
const isTransient = (error: unknown) => {
  if (error instanceof Error && error.name === "ZodError") return false;
  const code = (error as { code?: string } | null)?.code;
  return !code || !PERMANENT.has(code);
};

/**
 * In-flight read shared by everything that asks while it is running (page, metadata, OG image and the
 * file proxies regenerating at the same moment). Cleared as soon as it settles; caching is done by the
 * data cache below, not here. A full read is ~30 calls against Notion's ~3 requests/second limit.
 */
let inflight: Promise<RawResume> | null = null;

/** One uncached Notion read, validated by zod. Throws on any Notion error, invalid page or timeout. */
export const fetchRawResume = (): Promise<RawResume> => {
  if (inflight) return inflight;
  const { pageId, databaseIds } = notionEnv();
  const started = Date.now();
  const attempt = () => fetchRawResumeFromNotion(notionClient(), { pageId, databaseIds });
  const readOnce = async () => {
    try {
      return await attempt();
    } catch (error) {
      // One whole-read retry for a transient failure (a single slow call, a 429/5xx burst) while the
      // deadline still leaves room for a typical ~1.5 s read.
      if (!isTransient(error) || Date.now() - started > NOTION_DEADLINE_MS - RETRY_HEADROOM_MS) throw error;
      console.warn("[resume] retrying Notion read:", error instanceof Error ? error.message : error);
      return attempt();
    }
  };
  const read = withDeadline(readOnce(), NOTION_DEADLINE_MS)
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

export const RESUME_CACHE_TAG = "resume";
/** How long a Notion read is considered fresh (seconds). Matches the page's ISR window. */
export const RESUME_REVALIDATE_SECONDS = 60;

/**
 * Shared, durable copy of the Notion read (Next data cache; on Vercel shared by all functions).
 * - fresh (< 60 s): returned as is, no Notion call;
 * - stale, during a page regeneration: re-read in the foreground; if Notion fails or times out,
 *   Next returns the last good copy instead (stale-if-error), so the page keeps the last good content;
 * - stale, in a route handler (/avatar, /logo, /resume): returned immediately, refreshed in the background;
 * - missing (first read ever) and Notion down: throws.
 * Holds signed file URLs for the proxies; those never reach the HTML (mapResume drops them).
 */
const readResume = async (): Promise<RawResume> => resolveFavicons(await fetchRawResume());
// unstable_cache keys on the callback's source text, which the bundler minifies differently for the page
// and each route handler; a fixed toString makes them all share ONE cache entry.
readResume.toString = () => "readResume";

export const getRawResume = unstable_cache(
  readResume,
  ["resume-raw-v5"],
  { revalidate: RESUME_REVALIDATE_SECONDS, tags: [RESUME_CACHE_TAG] },
);

/**
 * Copy of the same read for the file proxies (/avatar, /logo, /resume), refreshed every 45 min instead of
 * 60 s. In a route handler a stale entry is refreshed in the background by *every* request that sees it,
 * across function instances; with a 60 s window, a page's 30+ logo requests would each start a full
 * Notion read (~30 calls) and trip the rate limit. The proxies only need file URLs, and Notion's signed
 * URLs live ~1 h; an expired one falls back to a fresh lookup of just that file.
 */
export const getRawResumeForFiles = unstable_cache(readResume, ["resume-raw-files-v5"], {
  revalidate: 45 * 60,
  tags: [RESUME_CACHE_TAG],
});

/**
 * Single entry point for resume content (server-only, Notion is the only source). The page is ISR with
 * a 60 s window (page.tsx); React `cache` dedupes within one render.
 */
export const getResume = cache(async (): Promise<Resume> => {
  try {
    return mapResume(await getRawResume(), { renderedAt: new Date() });
  } catch (error) {
    console.error("[resume] Notion read failed and no cached copy:", error instanceof Error ? error.message : error);
    throw error;
  }
});
