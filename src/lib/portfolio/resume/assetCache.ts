/**
 * Last-good bytes for the file proxies, kept in Vercel's Runtime Cache (shared by all functions in the
 * region) next to the CDN copy:
 * - a request whose `?v=` matches the stored bytes is answered from them: no Notion, no S3 fetch, so a
 *   CDN eviction or a new deployment never needs Notion;
 * - otherwise the current file is fetched (URL from the shared manifest), processed, stored and served;
 * - if that fails (Notion down, S3 URL expired, image host down) the last stored bytes are served with a
 *   short CDN cache; only when nothing was ever stored does the route answer 503 no-store.
 * Items above MAX_STORED_BYTES (Runtime Cache items are limited to 2 MB, base64 adds a third) are only
 * cached by the CDN. No `server-only` import: unit-tested with an in-memory store.
 */
import type { KV } from "./fileManifest";

export const MAX_STORED_BYTES = 1_400_000;
const TTL_SECONDS = 30 * 24 * 3600;

export type StoredAsset = { version: string | null; type: string; b64: string; storedAt: number; meta?: Record<string, string> };

export type Asset = { bytes: Uint8Array; type: string; version: string | null; meta?: Record<string, string> };

export type AssetResult =
  | ({ kind: "fresh"; from: "store" | "origin" } & Asset)
  | ({ kind: "stale" } & Asset)
  | { kind: "notFound" }
  | { kind: "unavailable"; error: unknown };

export type CurrentAsset = {
  version: string | null;
  /** Fetch + process the current file. */
  load: () => Promise<Omit<Asset, "version">>;
} | null;

const isStored = (x: unknown): x is StoredAsset => {
  const s = x as StoredAsset | null;
  return !!s && typeof s === "object" && typeof s.b64 === "string" && typeof s.type === "string";
};

const fromStored = (s: StoredAsset): Asset => ({ bytes: new Uint8Array(Buffer.from(s.b64, "base64")), type: s.type, version: s.version, meta: s.meta });

export const getAsset = async (opts: {
  store: KV;
  key: string;
  /** The `?v=` of the request, if any. */
  requestedVersion: string | null;
  /** Resolves the current file (shared manifest); null = no such file. May throw. */
  current: () => Promise<CurrentAsset>;
  now?: () => number;
}): Promise<AssetResult> => {
  const { store, key, requestedVersion } = opts;
  const now = opts.now ?? Date.now;
  const raw = await store.get(key).catch(() => null);
  const stored = isStored(raw) ? raw : null;
  if (stored && requestedVersion && stored.version === requestedVersion) return { kind: "fresh", from: "store", ...fromStored(stored) };

  try {
    const cur = await opts.current();
    if (!cur) return { kind: "notFound" };
    if (stored && cur.version && stored.version === cur.version) return { kind: "fresh", from: "store", ...fromStored(stored) };
    const loaded = await cur.load();
    const asset: Asset = { ...loaded, version: cur.version };
    if (loaded.bytes.byteLength <= MAX_STORED_BYTES) {
      const item: StoredAsset = { version: cur.version, type: loaded.type, b64: Buffer.from(loaded.bytes).toString("base64"), storedAt: now(), meta: loaded.meta };
      await store.set(key, item, { ttl: TTL_SECONDS, tags: ["resume-files"] }).catch(() => undefined);
    }
    return { kind: "fresh", from: "origin", ...asset };
  } catch (error) {
    if (stored) return { kind: "stale", ...fromStored(stored) };
    return { kind: "unavailable", error };
  }
};
