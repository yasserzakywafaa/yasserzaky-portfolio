/**
 * Opt-in checks against the real Notion API (skipped by default; CI has no token):
 *   NOTION_LIVE=1 NOTION_TOKEN=... yarn test            # live read validates + maps
 *   NOTION_RECORD=1 NOTION_TOKEN=... yarn test          # re-record __tests__/fixtures/notion-recording.json
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { Client } from "@notionhq/client";
import { describe, expect, it } from "vitest";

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
});
