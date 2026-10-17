/**
 * Opt-in end-to-end check against the real Notion API:
 *   NOTION_LIVE=1 NOTION_TOKEN=... yarn test
 * Skipped by default (CI has no token).
 */
import { writeFileSync } from "node:fs";
import { Client } from "@notionhq/client";
import { describe, expect, it } from "vitest";

import cv from "../fixtures/cv-supplement.json";
import snapshotJson from "../fixtures/notion-snapshot.json";
import { mapNotionSnapshot } from "../mapNotionSnapshot";
import { fetchRawResumeFromNotion } from "../notionSource";
import { rawResumeSchema } from "../schema";

const live = process.env.NOTION_LIVE === "1" && !!process.env.NOTION_TOKEN;

describe.skipIf(!live)("live Notion", () => {
  it("reads the resume page and matches the snapshot mapping", async () => {
    const notion = new Client({ auth: process.env.NOTION_TOKEN, timeoutMs: 15_000 });
    const raw = await fetchRawResumeFromNotion(notion, {
      pageId: process.env.NOTION_RESUME_PAGE_ID || "226cb2cdbd3d4145bf0fb3eacdfab63d",
    });
    const opts = { source: "notion-snapshot" as const, fetchedAt: "x", renderedAt: new Date(0) };
    const fromLive = mapNotionSnapshot(raw, cv, opts);
    const fromSnap = mapNotionSnapshot(rawResumeSchema.parse(snapshotJson), cv, opts);
    if (process.env.NOTION_LIVE_DUMP) {
      writeFileSync(process.env.NOTION_LIVE_DUMP, JSON.stringify({ raw, fromLive, fromSnap }, null, 2));
    }
    // The mapper orders work (by date) and projects (curated, then A–Z), so the rendered order must match exactly.
    expect(fromLive.profile).toEqual(fromSnap.profile);
    expect(fromLive.work).toEqual(fromSnap.work);
    expect(fromLive.projects).toEqual(fromSnap.projects);
    expect(fromLive.skills).toEqual(fromSnap.skills);
    expect(fromLive.education).toEqual(fromSnap.education);
    expect(fromLive.languages).toEqual(fromSnap.languages);
  }, 60_000);
});
