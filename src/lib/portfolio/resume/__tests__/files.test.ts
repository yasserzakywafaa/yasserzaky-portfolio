import { afterEach, describe, expect, it, vi } from "vitest";

import { getAsset, MAX_STORED_BYTES, type StoredAsset } from "../assetCache";
import {
  computeRefreshAt,
  createFileResolver,
  EXPIRY_MARGIN_MS,
  fileObjExpiry,
  isUsable,
  LOCK_KEY,
  MANIFEST_KEY,
  manifestFromRaw,
  readFilesFromNotion,
  REFRESH_AFTER_MS,
  urlExpiry,
  type FileManifest,
  type KV,
} from "../fileManifest";
import { createLimiter } from "../notionLimiter";
import { fetchRawResumeFromNotion } from "../notionSource";
import recordingJson from "./fixtures/notion-recording.json";
import { replayReader, type Recording } from "./recording";

const PAGE_ID = "226cb2cdbd3d4145bf0fb3eacdfab63d";
const recording = recordingJson as Recording;

/** Shared in-memory "Runtime Cache" (one per region) with a get/set counter. */
const memoryStore = () => {
  const map = new Map<string, unknown>();
  const ops = { get: 0, set: 0 };
  const store: KV = {
    get: async (k) => {
      ops.get++;
      await Promise.resolve();
      return map.has(k) ? structuredClone(map.get(k)) : null;
    },
    set: async (k, v) => {
      ops.set++;
      map.set(k, structuredClone(v));
    },
    delete: async (k) => {
      map.delete(k);
    },
  };
  return { store, map, ops };
};

const signed = (name: string, issued: Date, expiresSecs = 3600) => {
  const d = issued.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return `https://prod-files-secure.s3.us-west-2.amazonaws.com/ws/${name}?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=${d}&X-Amz-Expires=${expiresSecs}&X-Amz-Signature=abc`;
};

const manifest = (issuedAt: number, extra: Partial<FileManifest> = {}): FileManifest => {
  const base = {
    schema: 1 as const,
    issuedAt,
    sources: { pageId: PAGE_ID, work: "w", projects: "p" },
    avatar: { url: signed("me.png", new Date(issuedAt)), version: "av1", expiresAt: issuedAt + 3600_000 },
    logos: Object.fromEntries(
      Array.from({ length: 33 }, (_, i) => [`row${i}`, { url: `https://x.example/${i}.png`, version: `l${i}`, expiresAt: issuedAt + 3600_000, source: "icon" as const, rowUrl: null }]),
    ),
    resumeFiles: [],
    ...extra,
  };
  return { ...base, refreshAt: computeRefreshAt(issuedAt, [base.avatar, ...Object.values(base.logos)]) };
};

afterEach(() => {
  vi.useRealTimers();
});

describe("expiry detection", () => {
  const issued = new Date("2026-10-27T13:52:00Z");

  it("reads X-Amz-Date + X-Amz-Expires from a signed Notion file URL", () => {
    expect(urlExpiry(signed("a.png", issued, 3600), issued.getTime())).toBe(Date.parse("2026-10-27T14:52:00Z"));
    expect(urlExpiry(signed("a.png", issued, 600), 0)).toBe(Date.parse("2026-10-27T14:02:00Z"));
  });

  it("prefers Notion's expiry_time, assumes 1 h for unparseable Notion URLs, and never expires external images", () => {
    const t = issued.getTime();
    expect(fileObjExpiry({ type: "file", file: { url: signed("a.png", issued), expiry_time: "2026-10-27T14:30:00.000Z" } }, t)).toBe(Date.parse("2026-10-27T14:30:00Z"));
    expect(urlExpiry("https://file.notion.so/f/abc/logo.png", t)).toBe(t + 3600_000);
    expect(urlExpiry("https://www.example.com/favicon.ico", t)).toBeNull();
    expect(fileObjExpiry({ type: "external", external: { url: "https://cdn.example.com/logo.svg" } }, t)).toBeNull();
  });

  it("never uses URLs past 50 min of issue, or within the margin of the earliest expiry", () => {
    const t = issued.getTime();
    expect(computeRefreshAt(t, [{ url: "u", version: null, expiresAt: t + 3600_000 }])).toBe(t + REFRESH_AFTER_MS);
    expect(computeRefreshAt(t, [{ url: "u", version: null, expiresAt: t + 20 * 60_000 }, null])).toBe(t + 20 * 60_000 - EXPIRY_MARGIN_MS);
    const m = manifest(t);
    expect(isUsable(m, t + 49 * 60_000)).toBe(true);
    expect(isUsable(m, t + 51 * 60_000)).toBe(false);
  });

  it("builds the manifest from a full read: every logo row, the avatar and the data source ids", async () => {
    const raw = await fetchRawResumeFromNotion(replayReader(recording), { pageId: PAGE_ID });
    const m = manifestFromRaw(raw);
    expect(m.sources?.work).toBeTruthy();
    expect(m.sources?.projects).toBeTruthy();
    expect(m.avatar?.version).toBe(raw.page.avatarVersion);
    const logoRows = [...raw.workExperiences, ...raw.projects].filter((r) => r.iconSource && r.logoUrl);
    expect(Object.keys(m.logos).sort()).toEqual(logoRows.map((r) => r.id).sort());
    // the recording's file URLs are sanitised (no signature), so nothing in it expires...
    expect(m.refreshAt).toBeLessThanOrEqual(m.issuedAt + 6 * 3600_000);
    // ...a real signed Notion URL caps the manifest at 50 min
    const issued = new Date(raw._meta.fetchedAt);
    const real = manifestFromRaw({ ...raw, page: { ...raw.page, avatarUrl: signed("me.png", issued) } });
    expect(real.refreshAt).toBe(real.issuedAt + REFRESH_AFTER_MS);
  });
});

describe("one Notion read per cold burst (dedupe)", () => {
  it("34 concurrent image requests with expired URLs -> exactly 1 refresh, all get the same URLs", async () => {
    const { store, map } = memoryStore();
    const now = Date.now();
    map.set(MANIFEST_KEY, manifest(now - 2 * 3600_000)); // idle for 2 h: every saved URL is dead
    let reads = 0;
    const resolver = createFileResolver({
      store,
      refresh: async () => {
        reads++;
        await new Promise((r) => setTimeout(r, 30));
        return manifest(Date.now());
      },
    });
    const results = await Promise.all(Array.from({ length: 34 }, () => resolver.resolve()));
    expect(reads).toBe(1);
    expect(new Set(results.map((m) => m.issuedAt)).size).toBe(1);
    expect(isUsable(results[0], Date.now())).toBe(true);
    // ...and the next burst is served from the shared copy, no Notion
    await Promise.all(Array.from({ length: 34 }, () => resolver.resolve()));
    expect(reads).toBe(1);
  });

  it("a second function instance waits for the first one's refresh instead of reading Notion too", async () => {
    const { store, map } = memoryStore();
    map.set(MANIFEST_KEY, manifest(Date.now() - 2 * 3600_000));
    let reads = 0;
    const refresh = async () => {
      reads++;
      await new Promise((r) => setTimeout(r, 120));
      return manifest(Date.now());
    };
    const a = createFileResolver({ store, refresh, instanceId: "a", pollMs: 10 });
    const b = createFileResolver({ store, refresh, instanceId: "b", pollMs: 10 });
    const burstA = Promise.all(Array.from({ length: 17 }, () => a.resolve()));
    await new Promise((r) => setTimeout(r, 20)); // a holds the shared lock now
    expect(map.has(LOCK_KEY)).toBe(true);
    const burstB = Promise.all(Array.from({ length: 17 }, () => b.resolve()));
    const [ra, rb] = await Promise.all([burstA, burstB]);
    expect(reads).toBe(1);
    expect(b.stats.lockWaits).toBe(1);
    expect(rb[0]!.issuedAt).toBe(ra[0]!.issuedAt);
    expect(map.has(LOCK_KEY)).toBe(false);
  });

  it("end to end: 34 image requests -> one light Notion read (page + 2 data sources), no per-image calls", async () => {
    const raw = await fetchRawResumeFromNotion(replayReader(recording), { pageId: PAGE_ID });
    const stale = { ...manifestFromRaw(raw), issuedAt: 0, refreshAt: 1 };
    const { store, map } = memoryStore();
    map.set(MANIFEST_KEY, stale);
    const calls: string[] = [];
    const notion = Object.assign(replayReader(recording, calls), {});
    const reader = { ...notion, blocks: { ...notion.blocks, retrieve: async () => ({}) } };
    const resolver = createFileResolver({ store, refresh: (prev) => readFilesFromNotion(reader, { ...prev!, sources: prev!.sources! }, async () => null) });

    const ids = Object.keys(stale.logos);
    const keys = ["avatar", ...ids.map((id) => `logo:${id}`)];
    let fetched = 0;
    const results = await Promise.all(
      keys.map((key) =>
        getAsset({
          store,
          key,
          requestedVersion: null,
          current: async () => {
            const m = await resolver.resolve();
            const ref = key === "avatar" ? m.avatar : m.logos[key.slice(5)];
            return ref ? { version: ref.version, load: async () => (fetched++, { bytes: new Uint8Array([1, 2, 3]), type: "image/webp" }) } : null;
          },
        }),
      ),
    );
    expect(keys.length).toBeGreaterThanOrEqual(30);
    expect(results.every((r) => r.kind === "fresh")).toBe(true);
    expect(fetched).toBe(keys.length);
    expect(calls.filter((c) => c.startsWith("pages.retrieve")).length).toBe(1);
    expect(calls.filter((c) => c.startsWith("dataSources.query")).length).toBe(2);
    expect(calls.length).toBe(3);
    expect(resolver.stats.refreshes).toBe(1);
  });

  it("the page's ISR read seeds the manifest: image requests then make no Notion call", async () => {
    const { store } = memoryStore();
    let reads = 0;
    const resolver = createFileResolver({ store, refresh: async () => (reads++, manifest(Date.now())) });
    await resolver.seed(manifest(Date.now()));
    await Promise.all(Array.from({ length: 34 }, () => resolver.resolve()));
    expect(reads).toBe(0);
  });

  it("a failed refresh keeps the old URLs and backs off instead of retrying Notion on every request", async () => {
    const { store, map } = memoryStore();
    const old = manifest(Date.now() - 2 * 3600_000);
    map.set(MANIFEST_KEY, old);
    let reads = 0;
    const resolver = createFileResolver({
      store,
      refresh: async () => {
        reads++;
        throw Object.assign(new Error("You have been rate limited"), { code: "rate_limited" });
      },
    });
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const results = await Promise.all(Array.from({ length: 34 }, () => resolver.resolve()));
    await resolver.resolve();
    expect(reads).toBe(1);
    expect(results[0]!.issuedAt).toBe(old.issuedAt);
  });
});

describe("Notion limiter", () => {
  it("bursts up to `burst`, then holds ~3 requests/second, with at most `concurrency` in flight", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-27T12:00:00Z"));
    const limiter = createLimiter({ ratePerSec: 3, burst: 3, concurrency: 2 });
    const started: number[] = [];
    let inFlight = 0;
    let maxInFlight = 0;
    const call = () =>
      limiter.run(async () => {
        started.push(Date.now());
        inFlight++;
        maxInFlight = Math.max(maxInFlight, inFlight);
        await new Promise((r) => setTimeout(r, 50));
        inFlight--;
      });
    const all = Promise.all(Array.from({ length: 9 }, call));
    await vi.advanceTimersByTimeAsync(10_000);
    await all;
    const t0 = started[0]!;
    // 3 from the burst, the other 6 at ~3/s -> the 9th starts after ~2 s, not before
    expect(started[8]! - t0).toBeGreaterThanOrEqual(1900);
    expect(maxInFlight).toBeLessThanOrEqual(2);
    // any 1 s window after the burst holds at most 3 + the burst
    for (let i = 0; i < started.length; i++) expect(started.filter((s) => s >= started[i]! && s < started[i]! + 1000).length).toBeLessThanOrEqual(6);
  });

  it("on rate_limited, pauses everyone for Retry-After and retries", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-27T12:00:00Z"));
    const limiter = createLimiter({ ratePerSec: 3, burst: 10, concurrency: 4 });
    let first = true;
    const times: number[] = [];
    const rateLimited = Object.assign(new Error("You have been rate limited"), { code: "rate_limited", status: 429, headers: new Headers({ "retry-after": "2" }) });
    const a = limiter.run(async () => {
      times.push(Date.now());
      if (first) {
        first = false;
        throw rateLimited;
      }
      return "ok";
    });
    const pending = vi.advanceTimersByTimeAsync(5000);
    await expect(a).resolves.toBe("ok");
    await pending;
    expect(times[1]! - times[0]!).toBeGreaterThanOrEqual(2000);
    expect(limiter.stats.rateLimited).toBe(1);
  });

  it("gives up on a permanent error immediately and on rate_limited after the retries", async () => {
    vi.useFakeTimers();
    const limiter = createLimiter({ maxRateLimitRetries: 1 });
    let n = 0;
    const p = limiter.run(async () => {
      n++;
      throw Object.assign(new Error("nope"), { code: "object_not_found", status: 404 });
    });
    await expect(p).rejects.toThrow("nope");
    expect(n).toBe(1);
    let m = 0;
    const q = limiter.run(async () => {
      m++;
      throw Object.assign(new Error("limited"), { code: "rate_limited", status: 429 });
    });
    const assertion = expect(q).rejects.toThrow("limited");
    await vi.advanceTimersByTimeAsync(10_000);
    await assertion;
    expect(m).toBe(2);
  });
});

describe("image bytes: last good copy", () => {
  const stored = (version: string, bytes = [9, 9]): StoredAsset => ({ version, type: "image/webp", b64: Buffer.from(bytes).toString("base64"), storedAt: 0 });

  it("a matching ?v= is served from stored bytes without touching the manifest or Notion", async () => {
    const { store, map } = memoryStore();
    map.set("logo:a", stored("v1"));
    const current = vi.fn();
    const r = await getAsset({ store, key: "logo:a", requestedVersion: "v1", current });
    expect(r.kind).toBe("fresh");
    expect(current).not.toHaveBeenCalled();
  });

  it("serves the last good bytes when Notion / the image host fail", async () => {
    const { store, map } = memoryStore();
    map.set("logo:a", stored("v1", [1, 2]));
    const manifestDown = await getAsset({ store, key: "logo:a", requestedVersion: "v2", current: async () => { throw new Error("rate limited"); } });
    expect(manifestDown.kind).toBe("stale");
    expect(manifestDown.kind === "stale" && [...manifestDown.bytes]).toEqual([1, 2]);
    const hostDown = await getAsset({ store, key: "logo:a", requestedVersion: null, current: async () => ({ version: "v2", load: async () => { throw new Error("upstream 403"); } }) });
    expect(hostDown.kind).toBe("stale");
  });

  it("stores fresh bytes for next time, but not oversized files; nothing stored + failure -> unavailable", async () => {
    const { store, map } = memoryStore();
    const ok = await getAsset({ store, key: "logo:b", requestedVersion: "v1", current: async () => ({ version: "v1", load: async () => ({ bytes: new Uint8Array([5]), type: "image/png" }) }) });
    expect(ok.kind === "fresh" && ok.from).toBe("origin");
    expect((map.get("logo:b") as StoredAsset).version).toBe("v1");
    const again = await getAsset({ store, key: "logo:b", requestedVersion: "v1", current: async () => { throw new Error("must not be called"); } });
    expect(again.kind === "fresh" && again.from).toBe("store");

    await getAsset({ store, key: "resume:0", requestedVersion: null, current: async () => ({ version: "p", load: async () => ({ bytes: new Uint8Array(MAX_STORED_BYTES + 1), type: "application/pdf" }) }) });
    expect(map.has("resume:0")).toBe(false);

    const down = await getAsset({ store, key: "logo:c", requestedVersion: "v1", current: async () => { throw new Error("down"); } });
    expect(down.kind).toBe("unavailable");
    const missing = await getAsset({ store, key: "logo:d", requestedVersion: null, current: async () => null });
    expect(missing.kind).toBe("notFound");
  });
});
