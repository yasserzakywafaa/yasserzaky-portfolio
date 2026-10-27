/**
 * Opt-in checks against the real Notion API (skipped by default; CI has no token):
 *   NOTION_LIVE=1 NOTION_TOKEN=... yarn test            # live read validates + maps
 *   NOTION_RECORD=1 NOTION_TOKEN=... yarn test          # re-record __tests__/fixtures/notion-recording.json
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { Client } from "@notionhq/client";
import { describe, expect, it } from "vitest";

import { resolveFavicons } from "../favicon";
import { manifestFromRaw, readFilesFromNotion, REFRESH_AFTER_MS } from "../fileManifest";
import { mapResume } from "../mapResume";
import { fetchRawResumeFromNotion } from "../notionSource";
import { recordingReader, type Recording } from "./recording";

const PAGE_ID = process.env.NOTION_RESUME_PAGE_ID || "226cb2cdbd3d4145bf0fb3eacdfab63d";
const token = process.env.NOTION_TOKEN;
const live = (process.env.NOTION_LIVE === "1" || process.env.NOTION_RECORD === "1") && !!token;

describe.skipIf(!live)("live Notion", () => {
  it("reads and validates the Resume page", async () => {
    const real = new Client({ auth: token, timeoutMs: 15_000 });
    const rec: Recording = {};
    const reader = process.env.NOTION_RECORD === "1" ? recordingReader(real, rec) : real;
    const raw = await fetchRawResumeFromNotion(reader, { pageId: PAGE_ID });
    const resume = mapResume(raw, { renderedAt: new Date() });
    expect(resume.profile.name).not.toBe("");
    expect(JSON.stringify(resume)).not.toMatch(/amazonaws|X-Amz-/);
    if (process.env.NOTION_RECORD === "1") {
      writeFileSync(join(__dirname, "fixtures", "notion-recording.json"), JSON.stringify(rec, null, 1) + "\n");
    }
  }, 120_000);

  it("the light file-URL refresh (~5 calls) matches the full read's files", async () => {
    const real = new Client({ auth: token, timeoutMs: 15_000 });
    const full = manifestFromRaw(await resolveFavicons(await fetchRawResumeFromNotion(real, { pageId: PAGE_ID })));
    expect(full.sources?.work && full.sources.projects).toBeTruthy();
    let calls = 0;
    const count = <A, R>(fn: (a: A) => Promise<R>) => (a: A) => (calls++, fn(a));
    const reader = {
      pages: { retrieve: count(real.pages.retrieve.bind(real.pages)) },
      blocks: { children: { list: count(real.blocks.children.list.bind(real.blocks.children)) }, retrieve: count(real.blocks.retrieve.bind(real.blocks)) },
      databases: { retrieve: count(real.databases.retrieve.bind(real.databases)) },
      dataSources: { query: count(real.dataSources.query.bind(real.dataSources)) },
    };
    const light = await readFilesFromNotion(reader as never, { ...full, sources: full.sources! });
    expect(calls).toBe(3 + full.resumeFiles.length);
    expect(light.avatar?.version).toBe(full.avatar?.version);
    expect(Object.fromEntries(Object.entries(light.logos).map(([k, v]) => [k, v.version]))).toEqual(
      Object.fromEntries(Object.entries(full.logos).map(([k, v]) => [k, v.version])),
    );
    expect(light.resumeFiles.map((f) => f.version)).toEqual(full.resumeFiles.map((f) => f.version));
    // real signed URLs: parsed expiry, refresh well before it
    expect(light.avatar?.expiresAt).toBeGreaterThan(Date.now());
    expect(light.refreshAt).toBeLessThanOrEqual(light.issuedAt + REFRESH_AFTER_MS);
    expect(light.refreshAt).toBeLessThan(light.avatar!.expiresAt! );
  }, 120_000);
});
