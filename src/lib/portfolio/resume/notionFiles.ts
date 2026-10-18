import "server-only";

import type { PageObjectResponse } from "@notionhq/client";

import { faviconForRowUrl } from "./favicon";
import { getRawResumeForFiles } from "./getResume";
import { notionClient, notionEnv } from "./notionEnv";
import { fileVersion, findResumeFiles, listChildren, propText, rowLogoSource, rowLogoVersion, versionOf } from "./notionSource";

type FileLike = { type: string; file?: { url: string }; external?: { url: string } } | null | undefined;
const urlOf = (f: FileLike) => (f?.type === "file" ? f.file?.url : f?.type === "external" ? f.external?.url : undefined);

/**
 * CDN policy for the Notion file proxies. The page links them as `?v=<version>` (see notionSource
 * fileVersion), so a request whose `v` matches the current file is immutable: cached for a year by the
 * CDN and the browser, and a Notion change simply produces a new URL. Anything else (no `v`, or a stale
 * one from an old tab) gets the current file with a 60 s edge cache.
 */
export const fileCacheControl = (request: Request, current: string | null) => {
  const v = new URL(request.url).searchParams.get("v");
  return v && current && v === current ? "public, max-age=31536000, immutable" : "public, max-age=0, s-maxage=60";
};

export const NO_STORE = "no-store";

/** The file proxies' cached Notion read (data cache, 45 min), or null if there is none and Notion is down. */
export const cachedRaw = () => getRawResumeForFiles().catch(() => null);

type Source = () => Promise<string | null | undefined>;

/**
 * Fetches the first source that answers acceptably. Sources are tried in order: the URL from the cached
 * read (no Notion call; a signed URL in an old copy may have expired), then a fresh lookup in Notion.
 */
export const fetchFromSources = async (sources: Source[], accept: (res: Response) => boolean) => {
  let last: unknown = new Error("no source url");
  for (const get of sources) {
    try {
      const url = await get();
      if (!url) continue;
      const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000), headers: { accept: "image/*,application/pdf" } });
      if (accept(res)) return res;
      await res.body?.cancel();
      last = new Error(`upstream ${res.status} ${res.headers.get("content-type") ?? ""}`);
    } catch (error) {
      last = error;
    }
  }
  throw last;
};

/** Fresh signed URL + version of the Resume page icon (Notion file URLs expire after ~1h, never cache the URL). */
export const freshAvatar = async () => {
  const page = await notionClient().pages.retrieve({ page_id: notionEnv().pageId });
  const icon = ("icon" in page ? page.icon : null) as FileLike;
  return { url: urlOf(icon), version: fileVersion(icon) };
};

/** Fresh signed URL for the n-th resume PDF on the page (reads the page blocks only, no databases). */
export const freshResumeFile = async (index: number) => {
  const notion = notionClient();
  const top = await listChildren(notion, notionEnv().pageId);
  const meta = findResumeFiles(top)[index];
  if (!meta) return null;
  const block = top.flatMap(function walk(b): typeof top { return [b, ...(b.children ?? []).flatMap(walk)]; }).find((b) => b.id === meta.blockId);
  const data = block ? ((block as unknown as Record<string, FileLike>)[block.type] ?? null) : null;
  const url = urlOf(data);
  return url ? { url, fileName: meta.fileName, version: meta.version } : null;
};

/** Proxies a resume PDF (Notion signed URLs expire); versioned links are cached immutably at the edge. */
export const resumePdfResponse = async (request: Request, index: number) => {
  try {
    const raw = await cachedRaw();
    const v = new URL(request.url).searchParams.get("v");
    // The proxies' copy can be up to 45 min old: a replaced PDF (new `v`) is looked up fresh.
    const candidate = raw ? raw.resumeFiles[index] : undefined;
    const cached = candidate && (!v || v === candidate.version) ? candidate : undefined;
    let fresh: Awaited<ReturnType<typeof freshResumeFile>> | undefined;
    let upstream: Response;
    try {
      upstream = await fetchFromSources(
        [async () => cached?.url, async () => (fresh = await freshResumeFile(index))?.url],
        (res) => res.ok && !!res.body,
      );
    } catch (error) {
      if (fresh === null) return new Response("Not found", { status: 404, headers: { "cache-control": "public, max-age=0, s-maxage=60" } });
      throw error;
    }
    const fileName = cached?.fileName ?? fresh?.fileName ?? "resume.pdf";
    const version = cached?.version ?? fresh?.version ?? null;
    const download = new URL(request.url).searchParams.get("download") === "1";
    const ascii = fileName.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "");
    return new Response(upstream.body, {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `${download ? "attachment" : "inline"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
        "cache-control": fileCacheControl(request, version),
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    console.error("[resume-pdf]", error instanceof Error ? error.message : error);
    return new Response("Resume temporarily unavailable", { status: 503, headers: { "cache-control": NO_STORE, "retry-after": "120" } });
  }
};

/**
 * A work/project row's logo source, read straight from that row (one Notion call, no full page read).
 * Only database rows are served, so the proxy can't be pointed at arbitrary pages.
 */
export const freshRowLogo = async (rowId: string) => {
  const page = await notionClient().pages.retrieve({ page_id: rowId });
  if (!("properties" in page)) return null;
  const parent = (page as PageObjectResponse).parent;
  if (parent.type !== "database_id" && parent.type !== "data_source_id") return null;
  const row = page as PageObjectResponse;
  const name = propText(Object.values(row.properties).find((p) => p.type === "title"));
  const source = rowLogoSource(row);
  const url =
    source === "icon" ? urlOf(row.icon as FileLike)
    : source === "cover" ? urlOf(row.cover as FileLike)
    : source === "favicon" ? ((await faviconForRowUrl(propText(row.properties["URL"]))) ?? undefined)
    : undefined;
  const version = source === "favicon" ? (url ? versionOf(url) : null) : rowLogoVersion(row);
  return { name, source, version, url };
};
