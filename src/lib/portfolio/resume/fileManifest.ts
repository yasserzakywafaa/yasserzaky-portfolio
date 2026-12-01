/**
 * The file proxies' (/avatar, /logo/<id>, /resume) view of Notion: every file's source URL + version,
 * read from ONE shared copy instead of one Notion call per image.
 *
 * Why: Notion-hosted files are signed S3 URLs that expire ~1 h after issue. After a quiet hour every
 * saved URL was dead, so a cold visit's ~34 image requests each called Notion on their own and tripped
 * Notion's ~3 requests/s limit (all images 503 at once).
 *
 * How:
 * - the manifest is stored in Vercel's Runtime Cache (shared by all functions in the region), and
 *   re-written whenever the page's 60 s ISR refresh has just read Notion (seedFilesFromRaw: no extra calls);
 * - it is never used past REFRESH_AFTER_MS (50 min) of issue, or within EXPIRY_MARGIN_MS of the earliest
 *   parsed expiry (X-Amz-Date + X-Amz-Expires, or Notion's expiry_time);
 * - a stale manifest triggers ONE refresh: a single in-flight promise per instance, plus a short lock
 *   entry in the shared cache so other instances wait for it instead of reading Notion too;
 * - the refresh is a light read (page + 4 data source queries + the PDF blocks, ~7 calls) using the ids
 *   saved by the last full read; without them (first run) it falls back to one full read.
 * No `server-only` import: unit-tested with an in-memory store and a fake Notion.
 */
import type { BlockObjectResponse, PageObjectResponse } from "@notionhq/client";

import { faviconForRowUrl, urlOfRow } from "./favicon";
import { designImageKey, MAX_DESIGN_IMAGES } from "./mapResume";
import { fileVersion, propText, queryDataSource, rowLogoSource, versionOf, type NotionReader } from "./notionSource";
import type { RawResume } from "./schema";

export const REFRESH_AFTER_MS = 50 * 60_000;
export const EXPIRY_MARGIN_MS = 5 * 60_000;
/** Assumed lifetime of a Notion-hosted URL whose expiry can't be parsed. */
export const ASSUMED_LIFETIME_MS = 60 * 60_000;
/** Refresh cadence when nothing in the manifest expires (only external images / favicons). */
const NO_EXPIRY_REFRESH_MS = 6 * 3600_000;

export type FileRef = { url: string; version: string | null; expiresAt: number | null };
export type LogoRef = FileRef & { source: "icon" | "cover" | "favicon"; rowUrl: string | null };
export type PdfRef = FileRef & { blockId: string; fileName: string };

export type FileManifest = {
  schema: 1;
  /** When the URLs were issued (ms). */
  issuedAt: number;
  /** Don't use the URLs after this (ms). */
  refreshAt: number;
  /** Ids for the light refresh; null -> next refresh is a full read. */
  sources: { pageId: string; work: string | null; projects: string | null; designs?: string | null; tools?: string | null } | null;
  avatar: FileRef | null;
  logos: Record<string, LogoRef>;
  resumeFiles: PdfRef[];
  /** Design sample images by `designImageKey` (`<rowId>:<en|ar>:<index>`). Absent in manifests written before /design. */
  designs?: Record<string, FileRef>;
};

type FileObj = { type?: string; file?: { url?: string; expiry_time?: string }; external?: { url?: string } } | null | undefined;

const NOTION_HOSTED = /(^|\.)amazonaws\.com$|(^|\.)notion-static\.com$|(^|\.)notion\.so$|notionusercontent\.com$/i;

/**
 * Expiry (ms) of a signed file URL: X-Amz-Date + X-Amz-Expires, or `Expires` (epoch seconds); a
 * Notion-hosted URL without them is assumed to live ASSUMED_LIFETIME_MS from `issuedAt`. External
 * URLs (favicons, external images) don't expire: null.
 */
export const urlExpiry = (url: string, issuedAt: number): number | null => {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const q = (name: string) => {
    for (const [k, v] of u.searchParams) if (k.toLowerCase() === name.toLowerCase()) return v;
    return null;
  };
  const amzDate = q("X-Amz-Date");
  const amzExpires = q("X-Amz-Expires");
  if (amzDate && amzExpires) {
    const m = amzDate.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
    const secs = Number(amzExpires);
    if (m && Number.isFinite(secs)) return Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!, +m[4]!, +m[5]!, +m[6]!) + secs * 1000;
  }
  const expires = q("Expires");
  if (expires && /^\d{9,11}$/.test(expires)) return Number(expires) * 1000;
  if (NOTION_HOSTED.test(u.hostname) || q("X-Amz-Signature")) return issuedAt + ASSUMED_LIFETIME_MS;
  return null;
};

/** Expiry of a Notion file object: its `expiry_time`, else parsed from the URL. */
export const fileObjExpiry = (f: FileObj, issuedAt: number): number | null => {
  if (f?.type === "file") {
    const t = f.file?.expiry_time ? Date.parse(f.file.expiry_time) : Number.NaN;
    if (Number.isFinite(t)) return t;
    return f.file?.url ? (urlExpiry(f.file.url, issuedAt) ?? issuedAt + ASSUMED_LIFETIME_MS) : null;
  }
  return f?.type === "external" && f.external?.url ? urlExpiry(f.external.url, issuedAt) : null;
};

const fileUrlOf = (f: FileObj) => (f?.type === "file" ? f.file?.url : f?.type === "external" ? f.external?.url : undefined) ?? null;

/** When a manifest with these files must be refreshed. */
export const computeRefreshAt = (issuedAt: number, refs: (FileRef | null | undefined)[]): number => {
  const expiries = refs.map((r) => r?.expiresAt).filter((x): x is number => typeof x === "number");
  if (!expiries.length) return issuedAt + NO_EXPIRY_REFRESH_MS;
  return Math.min(issuedAt + REFRESH_AFTER_MS, Math.min(...expiries) - EXPIRY_MARGIN_MS);
};

const allRefs = (m: Pick<FileManifest, "avatar" | "logos" | "resumeFiles" | "designs">) => [
  m.avatar,
  ...Object.values(m.logos),
  ...m.resumeFiles,
  ...Object.values(m.designs ?? {}),
];

export const isUsable = (m: FileManifest | null | undefined, now: number): m is FileManifest => !!m && m.schema === 1 && now < m.refreshAt;

export const isManifest = (x: unknown): x is FileManifest => {
  const m = x as FileManifest | null;
  return !!m && typeof m === "object" && m.schema === 1 && typeof m.issuedAt === "number" && typeof m.refreshAt === "number" && !!m.logos && Array.isArray(m.resumeFiles);
};

/** Manifest from a full read (page ISR refresh). No Notion calls. */
export const manifestFromRaw = (raw: RawResume): FileManifest => {
  const issuedAt = Date.parse(raw._meta.fetchedAt) || Date.now();
  const ref = (url: string | null | undefined, version: string | null): FileRef | null =>
    url ? { url, version, expiresAt: urlExpiry(url, issuedAt) } : null;
  const logos: Record<string, LogoRef> = {};
  for (const r of [...raw.workExperiences, ...raw.projects, ...(raw.tools ?? [])]) {
    const f = r.iconSource ? ref(r.logoUrl, r.logoVersion) : null;
    if (f && r.iconSource) logos[r.id] = { ...f, source: r.iconSource, rowUrl: r.URL ?? null };
  }
  const resumeFiles: PdfRef[] = raw.resumeFiles.flatMap((f) => {
    const r = ref(f.url, f.version);
    return r ? [{ ...r, blockId: f.blockId, fileName: f.fileName }] : [];
  });
  const avatar = raw.page.hasAvatar ? ref(raw.page.avatarUrl, raw.page.avatarVersion) : null;
  const designs: Record<string, FileRef> = {};
  for (const d of raw.designSamples ?? []) {
    for (const lang of ["en", "ar"] as const) {
      d[lang].slice(0, MAX_DESIGN_IMAGES).forEach((f, i) => {
        const r = ref(f.url, f.version);
        if (r) designs[designImageKey(d.id, lang, i)] = r;
      });
    }
  }
  const ds = raw._meta.dataSources;
  const base = {
    schema: 1 as const,
    issuedAt,
    sources: ds ? { pageId: raw._meta.rootPageId, work: ds.work, projects: ds.projects, designs: ds.designs ?? null, tools: ds.tools ?? null } : null,
    avatar,
    logos,
    resumeFiles,
    designs,
  };
  return { ...base, refreshAt: computeRefreshAt(issuedAt, allRefs(base)) };
};

type FaviconLookup = (rawUrl: string | null | undefined) => Promise<string | null>;

/**
 * Light refresh of every file URL (~7 Notion calls): the page (avatar), the work, projects and AI tools data
 * sources (row icons/covers), the design data source (EN/AR images) and each resume PDF block. Favicon logos are external and kept from `prev`
 * (or looked up on the site itself, never via Notion).
 */
export const readFilesFromNotion = async (
  notion: NotionReader & { blocks: { retrieve: (args: { block_id: string }) => Promise<unknown> } },
  prev: FileManifest & { sources: NonNullable<FileManifest["sources"]> },
  favicon: FaviconLookup = faviconForRowUrl,
  now: () => number = Date.now,
): Promise<FileManifest> => {
  const issuedAt = now();
  const { pageId, work, projects, designs: designsDs = null, tools: toolsDs = null } = prev.sources;
  const rows = (ds: string | null) => (ds ? queryDataSource(notion, ds) : Promise.resolve([] as PageObjectResponse[]));
  const [page, workRows, projectRows, designRows, toolRows, blocks] = await Promise.all([
    notion.pages.retrieve({ page_id: pageId }),
    rows(work),
    rows(projects),
    rows(designsDs),
    rows(toolsDs),
    Promise.all(prev.resumeFiles.map((f) => notion.blocks.retrieve({ block_id: f.blockId }).catch(() => null))),
  ]);

  const icon = ("icon" in page ? page.icon : null) as FileObj;
  const avatarUrl = fileUrlOf(icon);
  const avatar: FileRef | null = avatarUrl ? { url: avatarUrl, version: fileVersion(icon), expiresAt: fileObjExpiry(icon, issuedAt) } : null;

  const logos: Record<string, LogoRef> = {};
  await Promise.all(
    [...workRows, ...projectRows, ...toolRows].map(async (r) => {
      if (!propText(Object.values(r.properties).find((p) => p.type === "title"))) return;
      const id = r.id.replace(/-/g, "");
      const source = rowLogoSource(r);
      const rowUrl = propText(r.properties["URL"]) || null;
      if (source === "icon" || source === "cover") {
        const f = (source === "icon" ? r.icon : r.cover) as FileObj;
        const url = fileUrlOf(f);
        if (url) logos[id] = { url, version: fileVersion(f), expiresAt: fileObjExpiry(f, issuedAt), source, rowUrl };
      } else if (source === "favicon") {
        const old = prev.logos[id];
        const url = old?.source === "favicon" && urlOfRow(old.rowUrl) === urlOfRow(rowUrl) ? old.url : await favicon(rowUrl);
        if (url) logos[id] = { url, version: versionOf(url), expiresAt: null, source, rowUrl };
      }
    }),
  );

  const resumeFiles: PdfRef[] = [];
  prev.resumeFiles.forEach((f, i) => {
    const b = blocks[i] as BlockObjectResponse | null;
    const data = b && (b.type === "file" || b.type === "pdf") ? ((b as unknown as Record<string, FileObj>)[b.type] ?? null) : null;
    const url = fileUrlOf(data);
    // A PDF block that vanished keeps its last URL until the next full read rebuilds the list.
    resumeFiles.push(url ? { ...f, url, version: fileVersion(data), expiresAt: fileObjExpiry(data, issuedAt) } : f);
  });

  const designs: Record<string, FileRef> = {};
  for (const r of designRows) {
    const id = r.id.replace(/-/g, "");
    for (const [lang, prop] of [["en", "EN"], ["ar", "AR"]] as const) {
      const p = r.properties[prop];
      if (p?.type !== "files") continue;
      p.files.slice(0, MAX_DESIGN_IMAGES).forEach((f, i) => {
        const url = fileUrlOf(f as FileObj);
        if (url) designs[designImageKey(id, lang, i)] = { url, version: fileVersion(f as FileObj), expiresAt: fileObjExpiry(f as FileObj, issuedAt) };
      });
    }
  }

  const base = { schema: 1 as const, issuedAt, sources: prev.sources, avatar, logos, resumeFiles, designs };
  return { ...base, refreshAt: computeRefreshAt(issuedAt, allRefs(base)) };
};

/** Minimal key-value store (Vercel Runtime Cache in production, a Map in tests). Must never throw. */
export type KV = {
  get: (key: string) => Promise<unknown>;
  set: (key: string, value: unknown, opts?: { ttl?: number; tags?: string[] }) => Promise<void>;
  delete: (key: string) => Promise<void>;
};

export const MANIFEST_KEY = "files-manifest:v1";
export const LOCK_KEY = "files-refresh-lock:v1";
export const FILES_TAG = "resume-files";

export type ResolverDeps = {
  store: KV;
  /** The Notion refresh (light read, or a full read when `prev` has no ids). */
  refresh: (prev: FileManifest | null) => Promise<FileManifest>;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
  instanceId?: string;
  /** How long to wait for another instance's refresh before doing our own. */
  lockWaitMs?: number;
  pollMs?: number;
  /** How long a per-instance copy is trusted before re-checking the shared store (ms). */
  memoMs?: number;
};

export const createFileResolver = (deps: ResolverDeps) => {
  const now = deps.now ?? Date.now;
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const instanceId = deps.instanceId ?? Math.random().toString(36).slice(2);
  const lockWaitMs = deps.lockWaitMs ?? 6000;
  const pollMs = deps.pollMs ?? 300;
  const memoMs = deps.memoMs ?? 30_000;
  const stats = { refreshes: 0, lockWaits: 0 };

  let memo: { m: FileManifest; at: number } | null = null;
  let inflight: Promise<FileManifest> | null = null;
  /** After a failed refresh, don't retry Notion from this instance for a while. */
  let backoff: { until: number; prev: FileManifest | null; error: unknown } | null = null;
  const BACKOFF_MS = 30_000;

  const readStore = async () => {
    const x = await deps.store.get(MANIFEST_KEY).catch(() => null);
    return isManifest(x) ? x : null;
  };

  const write = async (m: FileManifest) => {
    memo = { m, at: now() };
    await deps.store.set(MANIFEST_KEY, m, { ttl: 7 * 24 * 3600, tags: [FILES_TAG] }).catch(() => undefined);
  };

  const refresh = (prev: FileManifest | null): Promise<FileManifest> => {
    if (inflight) return inflight;
    const run = (async () => {
      const lock = (await deps.store.get(LOCK_KEY).catch(() => null)) as { until?: number; by?: string } | null;
      if (lock?.until && lock.until > now() && lock.by !== instanceId) {
        // Another instance is reading Notion right now: wait for its result instead of a second read.
        stats.lockWaits++;
        const until = Math.min(lock.until, now() + lockWaitMs);
        while (now() < until) {
          await sleep(pollMs);
          const m = await readStore();
          if (isUsable(m, now()) && m.issuedAt > (prev?.issuedAt ?? 0)) {
            memo = { m, at: now() };
            return m;
          }
        }
      }
      await deps.store.set(LOCK_KEY, { until: now() + 15_000, by: instanceId }, { ttl: 30, tags: [FILES_TAG] }).catch(() => undefined);
      try {
        stats.refreshes++;
        const m = await deps.refresh(prev);
        backoff = null;
        await write(m);
        return m;
      } catch (error) {
        // Notion down / rate limited: keep using the old URLs (they may still work, and the image
        // bytes cache covers them); with nothing at all, the caller serves last-good bytes or a 503.
        backoff = { until: now() + BACKOFF_MS, prev, error };
        console.warn("[files] Notion refresh failed:", error instanceof Error ? error.message : error);
        if (prev) return prev;
        throw error;
      } finally {
        await deps.store.delete(LOCK_KEY).catch(() => undefined);
      }
    })();
    inflight = run.finally(() => {
      inflight = null;
    });
    return inflight;
  };

  /**
   * Current manifest; refreshes (once, shared) when it is missing or near expiry.
   * `wantVersion`: a version the caller expects (e.g. a `?v=` from a fresher page); on mismatch the
   * shared store is re-read (no Notion call), since the page writes it whenever it reads Notion.
   */
  const resolve = async (match?: (m: FileManifest) => boolean): Promise<FileManifest> => {
    const t = now();
    if (memo && isUsable(memo.m, t) && t - memo.at < memoMs && (!match || match(memo.m))) return memo.m;
    if (inflight) return inflight;
    const stored = await readStore();
    if (isUsable(stored, now())) {
      memo = { m: stored, at: now() };
      return stored;
    }
    if (backoff && now() < backoff.until) {
      const prev = stored ?? backoff.prev;
      if (prev) return prev;
      throw backoff.error;
    }
    return refresh(stored ?? memo?.m ?? null);
  };

  /** The page just read Notion: publish its URLs (no extra Notion calls). */
  const seed = async (m: FileManifest) => {
    const current = memo?.m;
    if (current && current.issuedAt > m.issuedAt) return;
    await write(m);
  };

  return { resolve, seed, refresh, stats };
};

export type FileResolver = ReturnType<typeof createFileResolver>;
