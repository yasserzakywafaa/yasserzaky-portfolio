import { describe, expect, it } from "vitest";

import { faviconCandidates, faviconForRowUrl, resolveFavicons, urlOfRow } from "../favicon";
import { mapResume, nameFromTitle } from "../mapResume";
import { normalizeLocation, normalizeUrl, parseSkillLines, starsToLevel, stripEmoji } from "../normalize";
import { fetchRawResumeFromNotion, fileVersion } from "../notionSource";
import type { RawResume } from "../schema";
import recordingJson from "./fixtures/notion-recording.json";
import { replayReader, sanitize, type Recording } from "./recording";

const PAGE_ID = "226cb2cdbd3d4145bf0fb3eacdfab63d";
const recording = recordingJson as Recording;
const renderedAt = new Date("2026-10-17T17:00:00Z");

/** Edit a copy of the recording: (key, response) -> new response. */
const edited = (fn: (key: string, res: any) => any): Recording =>
  Object.fromEntries(Object.entries(structuredClone(recording)).map(([k, v]) => [k, fn(k, v)]));
const read = (rec: Recording, calls?: string[]) => fetchRawResumeFromNotion(replayReader(rec, calls), { pageId: PAGE_ID });
const dropBlocks = (pred: (b: any) => boolean) =>
  edited((k, res) => (k.startsWith("blocks.children.list") ? { ...res, results: res.results.filter((b: any) => !pred(b)) } : res));
const text = (b: any) => (b[b.type]?.rich_text ?? []).map((t: any) => t.plain_text).join("");

describe("normalisers", () => {
  it("strips emoji prefixes incl. ZWJ / skin tones", () => {
    expect(stripEmoji("🧳 Shiji Portugal")).toBe("Shiji Portugal");
    expect(stripEmoji("🧑🏻‍💻 Senior Frontend Engineer")).toBe("Senior Frontend Engineer");
    expect(stripEmoji("ℹ️ A Progressive Web application")).toBe("A Progressive Web application");
    expect(stripEmoji("Limkokwing University(CCC)")).toBe("Limkokwing University (CCC)");
  });
  it("cleans urls, locations, stars, skills, names", () => {
    expect(normalizeUrl("🔗 www.mymagic.my")).toBe("https://www.mymagic.my");
    expect(normalizeUrl("")).toBeNull();
    expect(normalizeLocation("📍Faro - Portugal")).toBe("Faro, Portugal");
    expect(starsToLevel("⭐⭐")).toBe(2);
    expect(parseSkillLines(["**AI**: OpenAI API, Prompts<br>Quality: OOP, Testing"])).toEqual([
      { label: "AI", items: ["OpenAI API", "Prompts"] },
      { label: "Quality", items: ["OOP", "Testing"] },
    ]);
    expect(nameFromTitle("Yasser Zaky - Resume")).toBe("Yasser Zaky");
  });
  it("sanitises recordings (signed URLs, phone numbers, users)", () => {
    expect(sanitize({ url: "https://prod-files-secure.s3.us-west-2.amazonaws.com/a/b/cv.pdf?X-Amz-Signature=abc" })).toEqual({ url: "https://files.example.invalid/cv.pdf" });
    expect(sanitize({ plain_text: "(+351) 912 345 678" })).toEqual({ plain_text: "000 000 000" });
    expect(sanitize({ last_edited_by: { id: "u1" } })).toEqual({ last_edited_by: { object: "user", id: "00000000-0000-0000-0000-000000000000" } });
  });
});

describe("Notion reader + mapper (recorded API responses)", () => {
  it("maps the real Resume page with no hardcoded content", async () => {
    const calls: string[] = [];
    const raw = await read(recording, calls);
    const r = mapResume(raw, { renderedAt });

    // No initials anywhere in the model: rows/profile get a real logo/photo or nothing.
    expect(r.profile).not.toHaveProperty("initials");
    for (const e of r.education) expect(Object.keys(e).sort()).toEqual(["degree", "location", "notes", "period", "school"]);

    expect(r.profile).toMatchObject({
      name: "Yasser Zaky",
      firstName: "Yasser",
      headline: "Senior Frontend Engineer",
      location: "Faro, Portugal",
      email: "yasserzakywafaa@gmail.com",
      avatar: { src: expect.stringMatching(/^\/avatar\?v=[\w-]{12}$/), alt: "Portrait of Yasser Zaky" },
    });
    expect(r.profile.summary).toMatch(/^Senior Frontend Engineer with/);
    expect(r.profile.links.linkedin).toMatch(/linkedin\.com\/in\//);
    // Not in Notion yet -> hidden, never invented
    expect(r.profile.status).toBeNull();
    expect(r.profile.focus).toEqual([]);
    expect(r.profile.contactNote).toBeNull();
    expect(r.profile.links.github).toBeNull();

    expect(r.work.length).toBe(8);
    expect(r.work.map((w) => w.company).slice(0, 2)).toEqual(["Swiss Lab of Intelligence (Swissli)", "Shiji Portugal"]);
    expect(r.work[0]).toMatchObject({ title: "Technical Co-Founder / Tech Lead", location: "Luzern, Switzerland · Remote", period: { start: "2023-06-01", end: null } });
    expect(r.work[1]).toMatchObject({ period: { start: "2020-06-01", end: null } });
    // every job has its CV bullets in the Notion row body
    expect(r.work.every((w) => w.highlights.length >= 2)).toBe(true);
    expect(r.work[1]!.highlights[0]).toMatch(/^Built and maintained micro-frontend modules/);
    expect(r.projects.length).toBe(22); // AI Recruiter archived (Hirivo is its rebrand)
    // Notion `Order` drives the order (Featured TalePod is pulled out into the large card)
    expect(r.projects.map((p) => p.name)).toEqual([
      "PI Training", "Aodit", "Hirivo", "Blogz", "TalePod", "Halal Haram", "cBook - CREATE", "ReviewPro Reputation",
      "Meridian Experiences", "Concept", "Shiji Group", "Zoof", "Casita", "MaGIC", "Qabila", "Property Turkey",
      "Doctoorum", "Pay Private", "Kickstart Interactive", "Enterprise Solutions", "Echo Creativity", "Center for Content Creation",
    ]);
    expect(r.projects.filter((p) => p.featured).map((p) => p.name)).toEqual(["TalePod"]);
    // every project has a logo (row icon or cover), always via the versioned proxy, never a Notion URL
    const logo = (id: string) => new RegExp(`^/logo/${id}\\?v=[\\w-]{12}$`);
    expect(r.projects.every((p) => logo(p.id).test(p.icon?.src ?? ""))).toBe(true);
    // work: cover logos; Swissli via its page icon (favicon)
    expect(r.work.every((w) => logo(w.id).test(w.logo?.src ?? ""))).toBe(true);
    expect(new Set(r.projects.map((p) => p.icon!.src.split("?v=")[1])).size).toBe(r.projects.length);
    expect(r.work[0]).toMatchObject({ company: "Swiss Lab of Intelligence (Swissli)", url: "https://swissli.vercel.app" });
    // Featured checkbox: only TalePod -> card; the rest -> "Earlier client work"
    expect(r.projects.filter((p) => p.featured).map((p) => p.name)).toEqual(["TalePod"]);
    expect(r.education.map((e) => e.school)).toEqual(["Limkokwing University of Creative Technology", "British Council"]);
    expect(r.education[0]).toMatchObject({ location: "Cyberjaya, Malaysia", period: { start: "2013-02-01", end: "2016-12-01" } });
    expect(r.skills.length).toBeGreaterThan(3);
    expect([...r.languages].sort((a, b) => a.name.localeCompare(b.name))).toEqual([
      { name: "Arabic", level: 5, label: "Native" },
      { name: "English", level: 5, label: "Native" },
      { name: "Portuguese", level: 2, label: "Basic" },
    ]);
    expect(r.resumes).toEqual([
      {
        href: expect.stringMatching(/^\/resume\?v=[\w-]{12}$/),
        downloadHref: expect.stringMatching(/^\/resume\?v=[\w-]{12}&download=1$/),
        label: "My Resume",
        fileName: expect.stringMatching(/\.pdf$/),
      },
    ]);

    // Hobbies is discovered but never queried; the phone callout is never read
    expect(calls.filter((c) => c.startsWith("dataSources.query")).length).toBe(3);
    const json = JSON.stringify(r);
    expect(json).not.toMatch(/[🧳🎯📍🔗📌]|ℹ️|🧑/u);
    expect(json).not.toMatch(/\+351|000 000 000|amazonaws|files\.example/);
  });

  it("reads work highlights, Featured/Order, Proficiency and profile callouts when Notion has them", async () => {
    const rec = edited((k, res) => {
      if (k.startsWith("dataSources.query")) {
        for (const row of res.results) {
          const p = row.properties;
          if (p["Description"]) {
            p["Featured"] = { type: "checkbox", checkbox: /TalePod/.test(JSON.stringify(p["Name"])) };
            p["Order"] = { type: "number", number: /TalePod/.test(JSON.stringify(p["Name"])) ? 1 : null };
          }
          if (p["Level"]) p["Proficiency"] = { type: "select", select: { name: "Native" } };
        }
      }
      if (k.startsWith("blocks.children.list")) {
        for (const b of res.results) {
          if (b.type === "callout" && /Faro/.test(text(b))) {
            const add = (emoji: string, s: string, href: string | null = null) => ({
              ...structuredClone(b),
              id: `${b.id}-${emoji}`,
              callout: { ...b.callout, icon: { type: "emoji", emoji }, rich_text: [{ type: "text", plain_text: s, href, text: { content: s, link: null } }] },
            });
            res.results.push(add("🟢", "Open to roles"), add("🏷️", "Next.js, Design Systems"), add("💬", "Email me."), add("🐙", "GitHub", "https://github.com/someone"));
            break;
          }
        }
      }
      return res;
    });
    // a Shiji row body with bullets
    const shiji = Object.entries(rec).find(([k, v]: any) => k.startsWith("dataSources.query") && JSON.stringify(v).includes("Shiji Portugal") && JSON.stringify(v).includes("Start Date"));
    const shijiId = (shiji![1] as any).results.find((r: any) => JSON.stringify(r.properties.Name).includes("Shiji Portugal")).id;
    rec[`blocks.children.list ${JSON.stringify({ block_id: shijiId, page_size: 100 })}`] = {
      object: "list", has_more: false, next_cursor: null,
      results: [{ object: "block", id: "x1", type: "bulleted_list_item", has_children: false, bulleted_list_item: { rich_text: [{ type: "text", plain_text: "Built micro-frontends." }] } }],
    };

    const r = mapResume(await read(rec), { renderedAt });
    expect(r.profile.status).toBe("Open to roles");
    expect(r.profile.focus).toEqual(["Next.js", "Design Systems"]);
    expect(r.profile.contactNote).toBe("Email me.");
    expect(r.profile.links.github).toBe("https://github.com/someone");
    expect(r.work.find((w) => w.company === "Shiji Portugal")!.highlights).toEqual(["Built micro-frontends."]);
    expect(r.projects[0]).toMatchObject({ name: "TalePod", featured: true });
    expect(r.projects.filter((p) => p.featured).length).toBe(1);
    expect(r.languages[0]!.label).toBe("Native");
  });

  it("hides what is missing instead of failing (no email, no languages db, no education)", async () => {
    const rec = dropBlocks(
      (b) =>
        (b.type === "callout" && /@/.test(text(b))) ||
        (b.type === "child_database" && /language/i.test(b.child_database.title)) ||
        (b.type === "callout" && ["🎓", "🎒"].includes(b.callout.icon?.emoji)),
    );
    const r = mapResume(await read(rec), { renderedAt });
    expect(r.profile.email).toBeNull();
    expect(r.languages).toEqual([]);
    expect(r.education).toEqual([]);
    expect(r.work.length).toBe(8);
  });

  it("throws when the page has no title (wrong page / no access)", async () => {
    const rec = edited((k, res) => {
      if (k.startsWith("pages.retrieve")) for (const p of Object.values<any>(res.properties)) if (p.type === "title") p.title = [];
      return res;
    });
    await expect(read(rec)).rejects.toThrow();
  });

  it("propagates API errors (no fallback content)", async () => {
    const rec = edited((k, res) => res);
    for (const k of Object.keys(rec)) if (k.startsWith("dataSources.query")) delete rec[k];
    await expect(read(rec)).rejects.toThrow(/No recorded response/);
  });
});

describe("logos", () => {
  it("picks the best favicon candidate and falls back to /favicon.ico", () => {
    const html = `<link rel="icon" href="/f32.png" sizes="32x32"><link rel="apple-touch-icon" href="/apple.png"><link rel="icon" href="/f.svg" type="image/svg+xml">`;
    expect(faviconCandidates(html, "https://ex.com/en")).toEqual([
      "https://ex.com/apple.png",
      "https://ex.com/f.svg",
      "https://ex.com/f32.png",
      "https://ex.com/favicon.ico",
    ]);
  });

  it("discovers a row URL's favicon once per instance and returns null for dead sites", async () => {
    const res = (body: string, type: string, status = 200) => new Response(body, { status, headers: { "content-type": type } });
    const hits: string[] = [];
    const fetcher = async (url: string) => {
      hits.push(url);
      return url === "https://ok.example/" ? res(`<link rel="icon" href="/i.png">`, "text/html")
        : url === "https://ok.example/i.png" ? res("png", "image/png")
        : res("nope", "text/html", 404);
    };
    expect(await faviconForRowUrl("🔗 https://ok.example/", fetcher as typeof fetch)).toBe("https://ok.example/i.png");
    const n = hits.length;
    expect(await faviconForRowUrl("🔗 https://ok.example/", fetcher as typeof fetch)).toBe("https://ok.example/i.png");
    expect(hits.length).toBe(n); // memoised
    expect(await faviconForRowUrl("https://down.example/", fetcher as typeof fetch)).toBeNull();
    expect(await faviconForRowUrl(null, fetcher as typeof fetch)).toBeNull();
  });
});

describe("favicon logos", () => {
  it("keeps rows whose favicon resolves (versioned by its URL) and drops the logo otherwise: no initials tile", async () => {
    const res = (body: string, type: string, status = 200) => new Response(body, { status, headers: { "content-type": type } });
    const fetcher = async (url: string) =>
      url === "https://fav-ok.example/" ? res(`<link rel="icon" href="/i.png">`, "text/html")
        : url === "https://fav-ok.example/i.png" ? res("png", "image/png")
        : res("nope", "text/html", 404);
    const base = { Name: "x", "Job Title": "", Location: [], "Start Date": null, "Multi-select": [], highlights: [] };
    const raw = {
      workExperiences: [
        { ...base, id: "a", URL: "🔗 https://fav-ok.example/", iconSource: "favicon", logoUrl: null, logoVersion: null },
        { ...base, id: "b", URL: "🔗 https://fav-down.example/", iconSource: "favicon", logoUrl: null, logoVersion: null },
        { ...base, id: "c", URL: null, iconSource: "cover", logoUrl: "https://files.example.invalid/c.png", logoVersion: "cover-v" },
      ],
      projects: [],
    } as unknown as RawResume;
    const out = await resolveFavicons(raw, fetcher as typeof fetch);
    expect(out.workExperiences.map((w) => [w.id, w.iconSource, w.logoUrl])).toEqual([
      ["a", "favicon", "https://fav-ok.example/i.png"],
      ["b", null, null],
      ["c", "cover", "https://files.example.invalid/c.png"],
    ]);
    expect(out.workExperiences[0]!.logoVersion).toMatch(/^[\w-]{12}$/);
    const mapped = mapResume({ ...raw, ...out, _meta: { rootPageId: "x", pageLastEditedAt: "2026-01-01T00:00:00Z", fetchedAt: "2026-01-01T00:00:00Z" }, page: { title: "Jane Doe - Resume", hasAvatar: false, heading: "", summary: "", callouts: {}, education: [], skills: [] }, languages: [], resumeFiles: [] } as unknown as RawResume, { renderedAt });
    expect(mapped.work.find((w) => w.id === "b")!.logo).toBeNull();
  });
});

describe("rows are never dropped for a broken link or a missing logo", () => {
  it("renders a project and a work row whose URL is unreachable: card kept, link as-is, no icon", async () => {
    const unreachable = async () => {
      throw new TypeError("fetch failed: getaddrinfo ENOTFOUND");
    };
    const raw = {
      _meta: { rootPageId: "x", pageLastEditedAt: "2026-01-01T00:00:00Z", fetchedAt: "2026-01-01T00:00:00Z" },
      page: { title: "Jane Doe - Resume", hasAvatar: false, heading: "", summary: "", callouts: {}, education: [], skills: [] },
      workExperiences: [
        { id: "w1", Name: "🧳 Old Agency", "Job Title": "Dev", Location: [], "Start Date": { start: "2016-01-01", end: "2017-01-01" }, URL: "🔗 http://old-agency.invalid", "Multi-select": [], highlights: ["Built things."], iconSource: "favicon", logoUrl: null, logoVersion: null },
      ],
      projects: [
        { id: "p1", Name: "🎯 Old Project", "Job Title": "Frontend Developer", Description: "Gone since 2017.", URL: "🔗 www.old-project.invalid", "Multi-select": ["HTML"], featured: false, order: 140, createdAt: "2017-01-01T00:00:00Z", iconSource: "favicon", logoUrl: null, logoVersion: null },
        { id: "p2", Name: "🎯 No URL", "Job Title": "", Description: "", URL: null, "Multi-select": [], featured: false, order: 150, createdAt: "2017-01-01T00:00:00Z", iconSource: null, logoUrl: null, logoVersion: null },
      ],
      languages: [],
      resumeFiles: [],
    } as unknown as RawResume;
    const resolved = await resolveFavicons(raw, unreachable as unknown as typeof fetch);
    const r = mapResume(resolved, { renderedAt });
    expect(r.projects.map((p) => p.name)).toEqual(["Old Project", "No URL"]);
    expect(r.projects[0]).toMatchObject({ url: "https://www.old-project.invalid", icon: null });
    expect(r.projects[1]).toMatchObject({ url: null, icon: null });
    expect(r.work).toHaveLength(1);
    expect(r.work[0]).toMatchObject({ company: "Old Agency", url: "http://old-agency.invalid", logo: null });
  });

  it("keeps MaGIC (old project, URL now 404) from the recorded Notion page", async () => {
    const r = mapResume(await read(recording), { renderedAt });
    expect(r.projects.map((p) => p.name)).toContain("MaGIC");
    expect(r.projects.find((p) => p.name === "MaGIC")).toMatchObject({ url: "https://www.mymagic.my" });
  });
});

describe("file versions (cache-busting keys)", () => {
  it("ignores Notion's per-read signature but changes when the file is replaced", () => {
    const f = (url: string) => ({ type: "file", file: { url } });
    const a1 = fileVersion(f("https://prod-files-secure.s3.us-west-2.amazonaws.com/ws/abc/photo.jpg?X-Amz-Signature=1"));
    const a2 = fileVersion(f("https://prod-files-secure.s3.us-west-2.amazonaws.com/ws/abc/photo.jpg?X-Amz-Signature=2"));
    const b = fileVersion(f("https://prod-files-secure.s3.us-west-2.amazonaws.com/ws/def/photo.jpg?X-Amz-Signature=1"));
    expect(a1).toMatch(/^[\w-]{12}$/);
    expect(a1).toBe(a2);
    expect(b).not.toBe(a1);
    // external URLs: the whole URL is the identity
    expect(fileVersion({ type: "external", external: { url: "https://x.example/a.png?v=1" } })).not.toBe(
      fileVersion({ type: "external", external: { url: "https://x.example/a.png?v=2" } }),
    );
    expect(fileVersion(null)).toBeNull();
  });
});

describe("project order", () => {
  it("sorts by Order asc, then rows without Order newest first", () => {
    const p = (Name: string, order: number | null, createdAt: string) => ({
      id: Name, Name, "Job Title": "", Description: "", URL: null, "Multi-select": [], featured: false, order, createdAt, iconSource: null, logoVersion: null,
    });
    const raw = {
      _meta: { rootPageId: "x", pageLastEditedAt: "2026-01-01T00:00:00Z", fetchedAt: "2026-01-01T00:00:00Z" },
      page: { title: "Jane Doe - Resume", hasAvatar: false, heading: "", summary: "", callouts: {}, education: [], skills: [] },
      workExperiences: [],
      projects: [p("old", null, "2020-01-01T00:00:00Z"), p("b", 20, "2019-01-01T00:00:00Z"), p("new", null, "2026-01-01T00:00:00Z"), p("a", 10, "2025-01-01T00:00:00Z")],
      languages: [],
      resumeFiles: [],
    } as unknown as RawResume;
    expect(mapResume(raw, { renderedAt }).projects.map((x) => x.name)).toEqual(["a", "b", "new", "old"]);
  });
});

describe("urlOfRow", () => {
  it("reads full URLs and bare domains typed without a scheme", () => {
    expect(urlOfRow("https://cursor.com")).toBe("https://cursor.com");
    expect(urlOfRow("🔗 https://ok.example/")).toBe("https://ok.example/");
    expect(urlOfRow("www.agentmail.to")).toBe("https://www.agentmail.to");
    expect(urlOfRow("openbot.run")).toBe("https://openbot.run");
    expect(urlOfRow("openbot.run/docs?a=1")).toBe("https://openbot.run/docs?a=1");
    expect(urlOfRow("not a url")).toBeNull();
    expect(urlOfRow("")).toBeNull();
    expect(urlOfRow(null)).toBeNull();
  });
});
