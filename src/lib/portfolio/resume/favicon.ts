import { versionOf } from "./notionSource";
import type { RawResume } from "./schema";
import { SITE } from "../site";

type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;

const UA = `Mozilla/5.0 (compatible; portfolio-logo-fetcher/1.0; +${SITE.url})`;
const TIMEOUT_MS = 5000;

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, "i"))?.[1] ?? null;

/**
 * Favicon candidates from a page's <link> tags, best first: apple-touch-icon, then the largest
 * sized icon, then any icon, then /favicon.ico.
 */
export const faviconCandidates = (html: string, baseUrl: string): string[] => {
  const links = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]);
  const scored: { href: string; score: number }[] = [];
  for (const tag of links) {
    const rel = (attr(tag, "rel") ?? "").toLowerCase();
    const href = attr(tag, "href");
    if (!href || !/\bicon\b|apple-touch-icon/.test(rel)) continue;
    const size = Math.max(0, ...(attr(tag, "sizes") ?? "").split(/\s+/).map((s) => Number.parseInt(s, 10) || 0));
    const svg = /svg/i.test(attr(tag, "type") ?? "") || /\.svg(\?|$)/i.test(href);
    const score = (rel.includes("apple-touch-icon") ? 1000 : 0) + (svg ? 500 : 0) + size;
    try {
      scored.push({ href: new URL(href, baseUrl).toString(), score });
    } catch {
      /* ignore malformed href */
    }
  }
  const out = scored.sort((a, b) => b.score - a.score).map((s) => s.href);
  out.push(new URL("/favicon.ico", baseUrl).toString());
  return [...new Set(out)];
};

const isImage = (res: Response) => res.ok && (res.headers.get("content-type") ?? "").toLowerCase().startsWith("image/");

/** First favicon URL of `siteUrl` that really serves an image, or null. Never throws. */
export const discoverFavicon = async (siteUrl: string, fetcher: Fetcher = fetch): Promise<string | null> => {
  const get = (url: string) => fetcher(url, { headers: { "user-agent": UA }, redirect: "follow", signal: AbortSignal.timeout(TIMEOUT_MS) });
  try {
    const page = await get(siteUrl);
    const html = page.ok && (page.headers.get("content-type") ?? "").includes("html") ? await page.text() : "";
    for (const candidate of faviconCandidates(html, page.url || siteUrl).slice(0, 4)) {
      try {
        const res = await get(candidate);
        if (isImage(res) && Number(res.headers.get("content-length") ?? "1") > 0) {
          await res.body?.cancel();
          return candidate;
        }
        await res.body?.cancel();
      } catch {
        /* try the next candidate */
      }
    }
  } catch {
    /* site down or blocked: no favicon */
  }
  return null;
};

/**
 * Site URL in a row's URL property: a full http(s) URL, or a bare domain such as "www.x.com" or
 * "openbot.run" (Notion keeps URL values as typed, so the scheme is often missing).
 */
export const urlOfRow = (raw: string | null | undefined) => {
  const m = (raw ?? "").match(/https?:\/\/\S+|\b(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?:[/?#]\S*)?/i)?.[0];
  return m ? (/^https?:\/\//i.test(m) ? m : `https://${m}`) : null;
};

/** Per-instance memo so a warm function doesn't re-crawl a site on every logo cache miss. */
const memo = new Map<string, { url: string | null; at: number }>();
const HIT_TTL_MS = 6 * 3600_000;
const MISS_TTL_MS = 3600_000;

/**
 * Favicon for a row's URL property (rows with neither a Notion icon nor a cover). Never throws.
 */
export const faviconForRowUrl = async (rawUrl: string | null | undefined, fetcher: Fetcher = fetch): Promise<string | null> => {
  const site = urlOfRow(rawUrl);
  if (!site) return null;
  const hit = memo.get(site);
  if (hit && Date.now() - hit.at < (hit.url ? HIT_TTL_MS : MISS_TTL_MS)) return hit.url;
  const url = await discoverFavicon(site, fetcher);
  memo.set(site, { url, at: Date.now() });
  return url;
};

/**
 * Resolves favicons for rows that have neither a Notion icon nor a cover (part of the cached Notion read,
 * so it runs in the background regeneration, never on a visitor's request). A row whose favicon can't be
 * found loses its logo: no avatar, never an initials tile.
 */
export const resolveFavicons = async (raw: RawResume, fetcher: Fetcher = fetch): Promise<RawResume> => {
  const fix = async <T extends { iconSource: string | null; logoUrl: string | null; logoVersion: string | null; URL?: string | null }>(row: T): Promise<T> => {
    if (row.iconSource !== "favicon") return row;
    const url = await faviconForRowUrl(row.URL, fetcher);
    return url ? { ...row, logoUrl: url, logoVersion: versionOf(url) } : { ...row, iconSource: null, logoUrl: null, logoVersion: null };
  };
  const [workExperiences, projects, tools] = await Promise.all([
    Promise.all(raw.workExperiences.map(fix)),
    Promise.all(raw.projects.map(fix)),
    Promise.all((raw.tools ?? []).map(fix)),
  ]);
  return { ...raw, workExperiences, projects, tools };
};
