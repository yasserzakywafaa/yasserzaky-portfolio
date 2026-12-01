import "server-only";

import { unstable_cache } from "next/cache";
import { cache } from "react";

import { resolveFavicons } from "./favicon";
import { mapResume } from "./mapResume";
import { notionClient, notionEnv } from "./notionEnv";
import { seedFilesFromRaw } from "./notionFiles";
import { fetchRawResumeFromNotion } from "./notionSource";
import type { RawResume } from "./schema";
import type { Resume } from "./types";

/**
 * Hard ceiling for one full Notion read (all page blocks + databases, ~32 calls), including one retry of
 * the whole read on a transient error. Every call goes through the instance's Notion limiter (burst 20,
 * then 3/s; Retry-After honoured on 429), so a full read takes ~1.5-5 s. Past this deadline the read
 * counts as failed (the last good copy keeps being served).
 */
export const NOTION_DEADLINE_MS = 12_000;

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
 * - missing (first read ever) and Notion down: throws.
 * Holds signed file URLs; those never reach the HTML (mapResume drops them). The file proxies don't read
 * this copy: they use the file manifest (fileManifest.ts), which every successful read here re-seeds.
 */
const readResume = async (): Promise<RawResume> => {
  const raw = await resolveFavicons(await fetchRawResume());
  // This read just got fresh signed URLs from Notion: hand them to the file proxies (no extra calls).
  await seedFilesFromRaw(raw);
  return raw;
};
// unstable_cache keys on the callback's source text, which the bundler minifies differently for the page
// and each route handler; a fixed toString makes them all share ONE cache entry.
readResume.toString = () => "readResume";

export const getRawResume = unstable_cache(
  readResume,
  ["resume-raw-v8"], // v8: + agents section, agents and AI tools database rows
  { revalidate: RESUME_REVALIDATE_SECONDS, tags: [RESUME_CACHE_TAG] },
);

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
