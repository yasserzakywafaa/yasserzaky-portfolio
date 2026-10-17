/**
 * Record/replay of real Notion API responses for tests.
 * The recording lives in __tests__/fixtures/notion-recording.json and is sanitised on write:
 * no signed file URLs, no user ids, no phone numbers.
 */
import type { NotionReader } from "../notionSource";

export type Recording = Record<string, unknown>;

const keyOf = (method: string, args: Record<string, unknown>) =>
  `${method} ${JSON.stringify(args, Object.keys(args).sort())}`;

const PHONE = /\(?\+\d{1,3}\)?[\s\d-]{7,}\d|\b\d{3}[\s-]?\d{3}[\s-]?\d{3}\b/g;

/** Deep-clean one API response before it is written to disk. */
export const sanitize = (value: unknown, key = ""): unknown => {
  if (Array.isArray(value)) return value.map((v) => sanitize(v));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === "request_id") continue;
      if (k === "created_by" || k === "last_edited_by") out[k] = { object: "user", id: "00000000-0000-0000-0000-000000000000" };
      else out[k] = sanitize(v, k);
    }
    return out;
  }
  if (typeof value === "string") {
    if ((key === "url" || key === "href") && /amazonaws\.com|notion-static\.com|X-Amz-/i.test(value)) {
      const name = decodeURIComponent(new URL(value).pathname.split("/").pop() ?? "file");
      return `https://files.example.invalid/${name}`;
    }
    if (key === "expiry_time") return "2099-01-01T00:00:00.000Z";
    if (/^tel:/i.test(value)) return "tel:+000000000000";
    return value.replace(PHONE, (m) => (/\d{4}-\d{2}-\d{2}/.test(m) ? m : "000 000 000"));
  }
  return value;
};

type AnyFn = (args: Record<string, unknown>) => Promise<unknown>;

/** Wrap a real client so every call is captured (sanitised) into `rec`. */
export const recordingReader = (real: NotionReader, rec: Recording): NotionReader => {
  const wrap = (method: string, fn: AnyFn) => async (args: Record<string, unknown>) => {
    const res = await fn(args);
    rec[keyOf(method, args)] = sanitize(res);
    return res;
  };
  return {
    pages: { retrieve: wrap("pages.retrieve", real.pages.retrieve as AnyFn) },
    blocks: { children: { list: wrap("blocks.children.list", real.blocks.children.list as AnyFn) } },
    databases: { retrieve: wrap("databases.retrieve", real.databases.retrieve as AnyFn) },
    dataSources: { query: wrap("dataSources.query", real.dataSources.query as AnyFn) },
  } as unknown as NotionReader;
};

/** Replays a recording; `edit` lets a test mutate responses to simulate missing content. */
export const replayReader = (rec: Recording, calls: string[] = []): NotionReader => {
  const play = (method: string) => async (args: Record<string, unknown>) => {
    const key = keyOf(method, args);
    calls.push(key);
    if (!(key in rec)) throw new Error(`No recorded response for ${key}`);
    return structuredClone(rec[key]);
  };
  return {
    pages: { retrieve: play("pages.retrieve") },
    blocks: { children: { list: play("blocks.children.list") } },
    databases: { retrieve: play("databases.retrieve") },
    dataSources: { query: play("dataSources.query") },
  } as unknown as NotionReader;
};
