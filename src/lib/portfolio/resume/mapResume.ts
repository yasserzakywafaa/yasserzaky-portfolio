import type { AgentItem, AgentTool, DesignImage, DesignSample, EducationItem, ProjectItem, Resume, WorkItem, YearMonth } from "./types";
import {
  normalizeLocation,
  normalizeTech,
  normalizeUrl,
  parseSkillLines,
  starsToLevel,
  stripEmoji,
} from "./normalize";
import type { RawDesignSample, RawResume, RawWork } from "./schema";

/** `?v=` cache-busting key for the Notion file proxies (immutable CDN caching per version). */
const versioned = (path: string, v: string | null | undefined) => (v ? `${path}?v=${encodeURIComponent(v)}` : path);

/** Logo proxy for a work or project row (Notion file URLs expire, so pages never link them). */
export const logoRoute = (id: string, version?: string | null) => versioned(`/logo/${id}`, version);
/** Proxy for the Notion page icon (the portrait). */
export const AVATAR_ROUTE = "/avatar";

/** First PDF on the page -> /resume, second -> /resume/plain (e.g. designed + ATS-friendly). */
export const RESUME_ROUTES = ["/resume", "/resume/plain"] as const;

export type DesignLang = "en" | "ar";
/** Most images one design row may expose (a mini deck is a handful of slides). */
export const MAX_DESIGN_IMAGES = 12;
/** Proxy for one image of a design row (Notion file URLs expire, so pages never link them). */
export const designImageRoute = (id: string, lang: DesignLang, index: number, version?: string | null) =>
  versioned(`/design-image/${id}/${lang}/${index}`, version);
/** Manifest key of one design image. */
export const designImageKey = (id: string, lang: DesignLang, index: number) => `${id}:${lang}:${index}`;

/** "4 × 1920×1080" / "1080x1080" -> the last W×H pair. */
export const parseSize = (s: string): { width: number; height: number } | null => {
  const all = [...s.matchAll(/(\d{2,5})\s*[×xX]\s*(\d{2,5})/g)];
  const m = all[all.length - 1];
  return m ? { width: Number(m[1]), height: Number(m[2]) } : null;
};

/** figma.com/design|file link -> embed.figma.com URL (null for anything else). */
export const figmaEmbedUrl = (raw: string | null | undefined): string | null => {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if (!/(^|\.)figma\.com$/i.test(u.hostname) || !/^\/(design|file|proto)\//.test(u.pathname)) return null;
    const e = new URL(`https://embed.figma.com${u.pathname.replace(/^\/file\//, "/design/")}`);
    const node = u.searchParams.get("node-id");
    if (node) e.searchParams.set("node-id", node);
    e.searchParams.set("embed-host", "share");
    return e.toString();
  } catch {
    return null;
  }
};

/** `designSamples` / `page.design` may be missing on raw copies cached before /design existed. */
const mapDesignSamples = (raw: RawResume): DesignSample[] =>
  [...(raw.designSamples ?? [])]
    .filter((d) => d.published !== false && (d.en.length > 0 || d.ar.length > 0))
    .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.createdAt.localeCompare(b.createdAt))
    .map((d) => {
      const name = stripEmoji(d.Name);
      const size = parseSize(d.Size);
      const images = (lang: DesignLang, files: RawDesignSample["en"]): DesignImage[] =>
        files.slice(0, MAX_DESIGN_IMAGES).map((f, i) => ({
          src: designImageRoute(d.id, lang, i, f.version),
          alt: `${name}, ${lang === "ar" ? "Arabic (RTL)" : "English"}${files.length > 1 ? `, ${i + 1} of ${files.length}` : ""}`,
          width: size?.width ?? null,
          height: size?.height ?? null,
        }));
      const figmaUrl = normalizeUrl(d["Figma URL"]);
      return {
        id: d.id,
        name,
        product: stripEmoji(d.Product),
        format: stripEmoji(d.Format),
        size: d.Size.trim(),
        description: d.Description.trim(),
        descriptionAr: d["Arabic Description"].trim(),
        figmaUrl,
        embedUrl: d.embed ? figmaEmbedUrl(figmaUrl) : null,
        en: images("en", d.en),
        ar: images("ar", d.ar),
      };
    });

/** Tool name as matched between an agent's `Tools` tag and an "AI Tools" row: alias-normalised, case-insensitive. */
export const toolKey = (name: string) => (normalizeTech([stripEmoji(name)])[0] ?? "").toLowerCase().replace(/\s+/g, " ").trim();

/** `agents` / `tools` / `page.agents` may be missing on raw copies cached before the agents section existed. */
const mapAgents = (raw: RawResume): AgentItem[] => {
  const byName = new Map<string, AgentTool>();
  for (const t of raw.tools ?? []) {
    const name = stripEmoji(t.Name);
    const key = toolKey(name);
    if (!key || byName.has(key)) continue; // first row wins on duplicate names
    byName.set(key, {
      name,
      icon: t.iconSource ? { src: logoRoute(t.id, t.logoVersion), alt: `${name} logo` } : null,
      url: normalizeUrl(t.URL),
    });
  }
  const tool = (name: string): AgentTool => byName.get(toolKey(name)) ?? { name, icon: null, url: null };
  return [...(raw.agents ?? [])]
    .filter((a) => a.published !== false)
    .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.createdAt.localeCompare(b.createdAt))
    .map((a) => ({
      id: a.id,
      name: stripEmoji(a.Name),
      type: stripEmoji(a.Type),
      description: stripEmoji(a.Description),
      schedule: stripEmoji(a.Schedule),
      outcome: stripEmoji(a.Outcome),
      url: normalizeUrl(a.URL),
      tools: normalizeTech(a.Tools).map(tool),
    }));
};

const toPeriod = (p: RawWork["Start Date"]): YearMonth | null =>
  p ? { start: p.start.slice(0, 10), end: p.end?.slice(0, 10) ?? null } : null;

const mapWork = (row: RawWork): WorkItem => ({
  id: row.id,
  company: stripEmoji(row.Name),
  title: stripEmoji(row["Job Title"]),
  location: row.Location.map(normalizeLocation).filter(Boolean).join(" · "),
  period: toPeriod(row["Start Date"]),
  url: normalizeUrl(row.URL),
  tech: normalizeTech(row["Multi-select"]),
  highlights: row.highlights.map(stripEmoji).filter(Boolean),
  logo: row.iconSource ? { src: logoRoute(row.id, row.logoVersion), alt: `${stripEmoji(row.Name)} logo` } : null,
});

/** "Jane Doe - Resume" -> "Jane Doe" */
export const nameFromTitle = (title: string) => stripEmoji(title.split(/\s+[-–—|·]\s+/)[0]);

const splitList = (s: string) =>
  s
    .split(/[,\n·]/)
    .map((x) => x.trim())
    .filter(Boolean);

export interface MapOptions {
  /** When this render happened (ISR regeneration time). */
  renderedAt: Date;
}

/** Notion raw content -> typed Resume. Pure; no defaults or copy beyond what Notion has. */
export const mapResume = (raw: RawResume, opts: MapOptions): Resume => {
  const work = raw.workExperiences
    .map(mapWork)
    .sort((a, b) => {
      // undated last; current roles first; then by start date desc
      if (!a.period || !b.period) return a.period ? -1 : b.period ? 1 : 0;
      if ((a.period.end === null) !== (b.period.end === null)) return a.period.end === null ? -1 : 1;
      return b.period.start.localeCompare(a.period.start);
    });

  // Without a `Featured` checkbox in Notion every project is shown as a card.
  const hasFeatured = raw.projects.some((p) => p.featured !== null);
  const projects: ProjectItem[] = [...raw.projects]
    .sort(
      (a, b) =>
        // Notion `Order` (number) asc; rows without one go last, newest first
        (a.order ?? Infinity) - (b.order ?? Infinity) ||
        b.createdAt.localeCompare(a.createdAt) ||
        a.Name.localeCompare(b.Name, "en"),
    )
    .map((p) => ({
      id: p.id,
      name: stripEmoji(p.Name),
      role: stripEmoji(p["Job Title"]),
      description: stripEmoji(p.Description),
      url: normalizeUrl(p.URL),
      tech: normalizeTech(p["Multi-select"]),
      featured: hasFeatured ? Boolean(p.featured) : true,
      icon: p.iconSource ? { src: logoRoute(p.id, p.logoVersion), alt: `${stripEmoji(p.Name)} logo` } : null,
    }));

  const education: EducationItem[] = raw.page.education.map((e) => ({
    degree: stripEmoji(e.degree),
    school: stripEmoji(e.school),
    location: stripEmoji(e.location),
    period: toPeriod(e.period),
    notes: e.notes.map(stripEmoji).filter(Boolean),
  }));

  const c = raw.page.callouts;
  const name = nameFromTitle(raw.page.title);

  return {
    profile: {
      name,
      firstName: name.split(/\s+/)[0] ?? name,
      headline: stripEmoji(raw.page.heading),
      summary: raw.page.summary.trim(),
      location: stripEmoji(c.location),
      email: c.email,
      avatar: raw.page.hasAvatar ? { src: versioned(AVATAR_ROUTE, raw.page.avatarVersion), alt: `Portrait of ${name}` } : null,
      status: stripEmoji(c.status) || null,
      focus: splitList(stripEmoji(c.focus)),
      contactNote: stripEmoji(c.contact) || null,
      links: {
        github: normalizeUrl(c.github),
        linkedin: normalizeUrl(c.linkedin),
        website: normalizeUrl(c.website),
      },
    },
    work,
    projects,
    skills: parseSkillLines(raw.page.skills).filter((g) => g.items.length > 0),
    education,
    languages: raw.languages
      .map((l) => ({ name: stripEmoji(l.Skill), level: starsToLevel(l.Level), label: stripEmoji(l.Proficiency) }))
      .sort((a, b) => b.level - a.level), // strongest first; Notion order within a level
    resumes: raw.resumeFiles.slice(0, RESUME_ROUTES.length).map((f, i) => ({
      href: versioned(RESUME_ROUTES[i]!, f.version),
      downloadHref: `${versioned(RESUME_ROUTES[i]!, f.version)}${f.version ? "&" : "?"}download=1`,
      label: f.label || f.fileName.replace(/\.pdf$/i, ""),
      fileName: f.fileName,
    })),
    design: { section: raw.page.design ?? null, samples: mapDesignSamples(raw) },
    agents: {
      section: raw.page.agents ? { title: stripEmoji(raw.page.agents.title), intro: raw.page.agents.intro.trim() } : null,
      items: mapAgents(raw),
    },
    meta: {
      fetchedAt: raw._meta.fetchedAt,
      notionEditedAt: raw._meta.pageLastEditedAt,
      renderedAt: opts.renderedAt.toISOString(),
    },
  };
};
