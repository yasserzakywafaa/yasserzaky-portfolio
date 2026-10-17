import { describe, expect, it } from "vitest";

import cv from "../fixtures/cv-supplement.json";
import snapshotJson from "../fixtures/notion-snapshot.json";
import { mapNotionSnapshot } from "../mapNotionSnapshot";
import { normalizeLocation, normalizeUrl, parseSkillLines, starsToLevel, stripEmoji } from "../normalize";
import { fetchRawResumeFromNotion } from "../notionSource";
import { rawResumeSchema } from "../schema";
import { buildFakeNotion, DB } from "./fakeNotion";

const snapshot = rawResumeSchema.parse(snapshotJson);
const opts = { source: "notion-snapshot" as const, fetchedAt: "2026-10-17T16:30:00.000Z", renderedAt: new Date("2026-10-17T17:00:00Z") };

describe("normalisers", () => {
  it("strips emoji prefixes incl. ZWJ / skin tones", () => {
    expect(stripEmoji("🧳 Shiji Portugal")).toBe("Shiji Portugal");
    expect(stripEmoji("🧑🏻‍💻 Senior Frontend Engineer")).toBe("Senior Frontend Engineer");
    expect(stripEmoji("ℹ️ A Progressive Web application")).toBe("A Progressive Web application");
    expect(stripEmoji("Limkokwing University(CCC)")).toBe("Limkokwing University (CCC)");
  });
  it("cleans urls, locations, stars, skills", () => {
    expect(normalizeUrl("🔗 www.mymagic.my")).toBe("https://www.mymagic.my");
    expect(normalizeUrl("")).toBeNull();
    expect(normalizeLocation("📍Faro - Portugal")).toBe("Faro, Portugal");
    expect(normalizeLocation("📍Vienna Austria")).toBe("Vienna, Austria");
    expect(starsToLevel("⭐⭐")).toBe(2);
    expect(parseSkillLines(["**AI & Automation**: OpenAI API, Prompt Engineering<br>Architecture & Quality: OOP, Testing"])).toEqual([
      { label: "AI & Automation", items: ["OpenAI API", "Prompt Engineering"] },
      { label: "Architecture & Quality", items: ["OOP", "Testing"] },
    ]);
  });
});

describe("snapshot mapping", () => {
  const resume = mapNotionSnapshot(snapshot, cv, opts);
  it("produces a clean resume without emoji or phone", () => {
    const json = JSON.stringify(resume);
    expect(json).not.toMatch(/[🧳🎯📍🔗📌]|ℹ️|🧑/u);
    expect(json).not.toMatch(/910 964|\+351/);
    expect(resume.work[0]?.company).toBe("Swiss Lab of Intelligence (Swissli)");
    expect(resume.work.find((w) => w.company === "Shiji Portugal")?.period.end).toBeNull();
    expect(resume.projects.slice(0, 3).map((p) => p.name)).toEqual(["TalePod", "Blogz", "Aodit"]);
    expect(resume.skills.map((s) => s.label)).toEqual([
      "Frontend", "Backend & Data", "AI & Automation", "Architecture & Quality", "Design & UX", "DevOps & Tools",
    ]);
    expect(resume.languages).toEqual([
      { name: "English", level: 5, label: "Native" },
      { name: "Arabic", level: 5, label: "Native" },
      { name: "Portuguese", level: 2, label: "Basic" },
    ]);
  });
  it("drops the CV Swissli gap-filler once Notion has a Swissli row", () => {
    const withSwissli = structuredClone(snapshot);
    withSwissli.workExperiences.push({ ...withSwissli.workExperiences[0]!, id: "sw", Name: "🧳 Swissli" });
    const r = mapNotionSnapshot(withSwissli, cv, opts);
    expect(r.work.filter((w) => /swiss/i.test(w.company))).toHaveLength(1);
    expect(r.work.find((w) => /swiss/i.test(w.company))?.source).toBe("notion");
  });
});

describe("live Notion reader (fake API mirroring the real page)", () => {
  it("walks blocks, discovers databases by title and maps to the same Resume as the snapshot", async () => {
    const { notion, calls } = buildFakeNotion(snapshot);
    const raw = await fetchRawResumeFromNotion(notion, { pageId: snapshot._meta.rootPageId });

    expect(calls).toContain(`query:ds:${DB.work}`);
    expect(calls).toContain(`query:ds:${DB.projects}`);
    expect(calls).toContain(`query:ds:${DB.languages}`);
    expect(calls).not.toContain(`query:ds:${DB.hobbies}`);
    expect(raw.page.callouts.email).toBe("yasserzakywafaa@gmail.com");

    const live = mapNotionSnapshot(raw, cv, opts);
    const fromSnapshot = mapNotionSnapshot(snapshot, cv, opts);
    expect({ ...live, meta: null }).toEqual({ ...fromSnapshot, meta: null });
  });

  it("honours database id overrides", async () => {
    const { notion, calls } = buildFakeNotion(snapshot, { omitLanguagesDb: true });
    await fetchRawResumeFromNotion(notion, { pageId: snapshot._meta.rootPageId, databaseIds: { languages: DB.languages } });
    expect(calls).toContain(`query:ds:${DB.languages}`);
  });

  it("throws (so the caller falls back) when a database is missing", async () => {
    const { notion } = buildFakeNotion(snapshot, { omitLanguagesDb: true });
    await expect(fetchRawResumeFromNotion(notion, { pageId: snapshot._meta.rootPageId })).rejects.toThrow(/databases not found/);
  });

  it("throws on invalid data (zod)", async () => {
    const broken = structuredClone(snapshot);
    broken.page.callouts.email = "not-an-email";
    const { notion } = buildFakeNotion(broken);
    await expect(fetchRawResumeFromNotion(notion, { pageId: snapshot._meta.rootPageId })).rejects.toThrow();
  });
});
