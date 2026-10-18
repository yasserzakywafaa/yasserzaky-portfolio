import "server-only";

import { connection } from "next/server";
import { cache } from "react";

import { mapResume } from "./mapResume";
import { notionClient, notionEnv } from "./notionEnv";
import { fetchRawResumeFromNotion } from "./notionSource";
import type { RawResume } from "./schema";
import type { Resume } from "./types";

/**
 * Hard ceiling for one full Notion read (all page blocks + databases), including one retry of the whole
 * read on a transient error. Each Notion HTTP call also has its own short timeout and one 429/5xx retry
 * (notionEnv.ts). Past this deadline the visitor gets the maintenance page instead of waiting.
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

/**
 * Notion errors worth one whole-read retry: timeouts, 5xx, network errors. Not auth, not-found or bad
 * data, and not rate limits: the client already retried those once, and another ~30 calls into an
 * exhausted rate-limit bucket only makes the next visitor fail too.
 */
const PERMANENT = new Set(["unauthorized", "restricted_resource", "object_not_found", "validation_error", "invalid_request", "invalid_json", "rate_limited"]);
const isTransient = (error: unknown) => {
  if (error instanceof Error && error.name === "ZodError") return false;
  const code = (error as { code?: string } | null)?.code;
  return !code || !PERMANENT.has(code);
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
  const attempt = () => fetchRawResumeFromNotion(notionClient(), { pageId, databaseIds });
  const readOnce = async () => {
    try {
      return await attempt();
    } catch (error) {
      // One whole-read retry for a transient failure (a single slow call, a 5xx) while the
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
