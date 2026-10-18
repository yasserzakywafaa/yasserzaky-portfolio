import type { EducationItem, ProjectItem, Resume, WorkItem, YearMonth } from "./types";
import {
  initialsOf,
  normalizeLocation,
  normalizeTech,
  normalizeUrl,
  parseSkillLines,
  starsToLevel,
  stripEmoji,
} from "./normalize";
import type { RawResume, RawWork } from "./schema";

/** `?v=` cache-busting key for the Notion file proxies (immutable CDN caching per version). */
const versioned = (path: string, v: string | null | undefined) => (v ? `${path}?v=${encodeURIComponent(v)}` : path);

/** Logo proxy for a work or project row (Notion file URLs expire, so pages never link them). */
export const logoRoute = (id: string, version?: string | null) => versioned(`/logo/${id}`, version);
/** Proxy for the Notion page icon (the portrait). */
export const AVATAR_ROUTE = "/avatar";

/** First PDF on the page -> /resume, second -> /resume/plain (e.g. designed + ATS-friendly). */
export const RESUME_ROUTES = ["/resume", "/resume/plain"] as const;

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
  /** When this request's render happened (the page reads Notion live on every request). */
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
      initials: initialsOf(name),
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
    meta: {
      fetchedAt: raw._meta.fetchedAt,
      notionEditedAt: raw._meta.pageLastEditedAt,
      renderedAt: opts.renderedAt.toISOString(),
    },
  };
};
