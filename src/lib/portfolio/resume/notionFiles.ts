import "server-only";

import { getCache } from "@vercel/functions";

import { getAsset, type AssetResult, type CurrentAsset } from "./assetCache";
import { resolveFavicons } from "./favicon";
import { createFileResolver, manifestFromRaw, readFilesFromNotion, type FileManifest, type KV } from "./fileManifest";
import { notionClient } from "./notionEnv";
import type { RawResume } from "./schema";

/**
 * Shared plumbing of the file proxies (/avatar, /logo/<id>, /resume, /resume/plain).
 * Visitors never call Notion directly: URLs come from the shared file manifest (fileManifest.ts) and
 * bytes from the CDN, then the Runtime Cache (assetCache.ts), and only then from the signed URL.
 */

/** Vercel Runtime Cache (in-memory per instance outside Vercel). Errors/timeouts read as a miss. */
const runtimeCache = getCache({ namespace: "yzportfolio" });
export const fileStore: KV = {
  get: (key) => runtimeCache.get(key).catch(() => null),
  set: (key, value, opts) => runtimeCache.set(key, value, opts).catch(() => undefined),
  delete: (key) => runtimeCache.delete(key).catch(() => undefined),
};

const fullRead = async () => {
  // Lazy: getResume imports this module (seedFilesFromRaw).
  const { fetchRawResume } = await import("./getResume");
  return manifestFromRaw(await resolveFavicons(await fetchRawResume()));
};

export const fileResolver = createFileResolver({
  store: fileStore,
  refresh: async (prev: FileManifest | null) => {
    const started = Date.now();
    const m = prev?.sources ? await readFilesFromNotion(notionClient(), { ...prev, sources: prev.sources }) : await fullRead();
    console.info(`[files] Notion file-URL refresh (${prev?.sources ? "light" : "full"}) ok in ${Date.now() - started}ms`);
    return m;
  },
});

/** Called after every successful full Notion read (page ISR refresh): publishes fresh URLs for free. */
export const seedFilesFromRaw = async (raw: RawResume) => {
  try {
    await fileResolver.seed(manifestFromRaw(raw));
  } catch (error) {
    console.warn("[files] seeding the file manifest failed:", error instanceof Error ? error.message : error);
  }
};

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
export const SHORT_CDN = "public, max-age=0, s-maxage=60";

/** GET a signed / external file URL (never cached by fetch; 8 s cap). Throws unless `accept` passes. */
export const fetchUpstream = async (url: string, accept: (res: Response) => boolean) => {
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000), headers: { accept: "image/*,application/pdf" } });
  if (accept(res)) return res;
  await res.body?.cancel();
  throw new Error(`upstream ${res.status} ${res.headers.get("content-type") ?? ""}`);
};

export const requestedVersion = (request: Request) => new URL(request.url).searchParams.get("v");

/** One file of the manifest -> bytes (store, else origin, else last good). */
export const getFile = <R extends { url: string; version: string | null }>(
  request: Request,
  key: string,
  pick: (m: FileManifest) => R | null | undefined,
  load: (ref: R) => Promise<{ bytes: Uint8Array; type: string; meta?: Record<string, string> }>,
): Promise<AssetResult> => {
  const v = requestedVersion(request);
  return getAsset({
    store: fileStore,
    key,
    requestedVersion: v,
    current: async (): Promise<CurrentAsset> => {
      const m = await fileResolver.resolve(v ? (x) => pick(x)?.version === v : undefined);
      const ref = pick(m);
      return ref ? { version: ref.version, load: () => load(ref) } : null;
    },
  });
};

/** Standard response for a file result. */
export const fileResponse = (
  request: Request,
  result: AssetResult,
  label: string,
  headers: (r: Extract<AssetResult, { bytes: Uint8Array }>) => Record<string, string> = () => ({}),
) => {
  if (result.kind === "notFound") return new Response("Not found", { status: 404, headers: { "cache-control": SHORT_CDN } });
  if (result.kind === "unavailable") {
    console.error(`[${label}]`, result.error instanceof Error ? result.error.message : result.error);
    return new Response(`${label} temporarily unavailable`, { status: 503, headers: { "cache-control": NO_STORE, "retry-after": "60" } });
  }
  if (result.kind === "stale") console.warn(`[${label}] serving last good bytes (${result.version})`);
  const cacheControl = result.kind === "fresh" ? fileCacheControl(request, result.version) : SHORT_CDN;
  return new Response(new Uint8Array(result.bytes), {
    headers: { "content-type": result.type, "cache-control": cacheControl, "x-content-type-options": "nosniff", ...headers(result) },
  });
};

/** Proxies a resume PDF (Notion signed URLs expire); versioned links are cached immutably at the edge. */
export const resumePdfResponse = async (request: Request, index: number) => {
  const result = await getFile(
    request,
    `resume:${index}`,
    (m) => m.resumeFiles[index],
    async (ref) => {
      const res = await fetchUpstream(ref.url, (r) => r.ok && !!r.body);
      return { bytes: new Uint8Array(await res.arrayBuffer()), type: "application/pdf", meta: { fileName: ref.fileName || "resume.pdf" } };
    },
  );
  const download = new URL(request.url).searchParams.get("download") === "1";
  return fileResponse(request, result, "resume-pdf", (r) => {
    const fileName = r.meta?.fileName ?? "resume.pdf";
    const ascii = fileName.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "");
    return {
      "content-type": "application/pdf",
      "content-disposition": `${download ? "attachment" : "inline"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
    };
  });
};
