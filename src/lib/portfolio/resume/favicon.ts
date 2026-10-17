import type { RawResume } from "./schema";

type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;

const UA = "Mozilla/5.0 (compatible; yasserzaky-portfolio/1.0; +https://yasserzaky-portfolio.vercel.app)";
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

const urlOfRow = (raw: string | null | undefined) => {
  const m = (raw ?? "").match(/https?:\/\/\S+|(?:www\.)\S+/i)?.[0];
  return m ? (m.startsWith("http") ? m : `https://${m}`) : null;
};

/**
 * Resolves favicons for rows that have neither a Notion icon nor a cover. A row whose favicon can't be
 * found loses its logo (work: no avatar; projects: monogram). Runs inside the cached Notion read (1h).
 */
export const resolveFavicons = async (raw: RawResume, fetcher: Fetcher = fetch): Promise<RawResume> => {
  const fix = async <T extends { iconSource: string | null; faviconUrl: string | null; URL?: string | null }>(row: T): Promise<T> => {
    if (row.iconSource !== "favicon") return row;
    const site = urlOfRow(row.URL);
    const faviconUrl = site ? await discoverFavicon(site, fetcher) : null;
    return { ...row, faviconUrl, iconSource: faviconUrl ? "favicon" : null };
  };
  const [workExperiences, projects] = await Promise.all([Promise.all(raw.workExperiences.map(fix)), Promise.all(raw.projects.map(fix))]);
  return { ...raw, workExperiences, projects };
};
