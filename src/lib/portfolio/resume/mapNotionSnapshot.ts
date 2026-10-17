import type { EducationItem, ProjectItem, Resume, WorkItem } from "./types";
import {
  normalizeLocation,
  normalizeTech,
  normalizeUrl,
  parseSkillLines,
  starsToLevel,
  stripEmoji,
} from "./normalize";

import type cvSupplementJson from "./fixtures/cv-supplement.json";
import type { RawResume, RawWork } from "./schema";

export type CvSupplement = typeof cvSupplementJson;

/** Projects that should lead the list (Swissli products first), by Notion name after emoji strip. */
const FEATURED_ORDER = [
  "TalePod",
  "Blogz",
  "Aodit",
  "PI Training",
  "AI Recruiter",
  "cBook - CREATE",
  "ReviewPro Reputation",
  "Meridian Experiences",
  "Concept",
];

const mapWork = (row: RawWork, cv: CvSupplement, source: WorkItem["source"]): WorkItem => {
  const company = stripEmoji(row.Name);
  const highlights =
    Object.entries(cv.highlights as Record<string, string[]>).find(([k]) => stripEmoji(k) === company)?.[1] ?? [];
  return {
    id: row.id,
    company,
    title: stripEmoji(row["Job Title"]),
    location: row.Location.map(normalizeLocation).join(" · "),
    period: { start: row["Start Date"].start.slice(0, 10), end: row["Start Date"].end?.slice(0, 10) ?? null },
    url: normalizeUrl(row.URL),
    tech: normalizeTech(row["Multi-select"]),
    highlights,
    source,
  };
};

export interface MapOptions {
  source: Resume["meta"]["source"];
  /** When the raw content was read from Notion. */
  fetchedAt: string;
  /** When this page render happened (ISR regeneration time). */
  renderedAt: Date;
}

export const mapNotionSnapshot = (snap: RawResume, cv: CvSupplement, opts: MapOptions): Resume => {
  const work = [
    ...snap.workExperiences.map((r) => mapWork(r, cv, "notion")),
    // CV gap-fillers only when Notion does not have that company yet
    ...cv.extraWork
      .filter((r) => !snap.workExperiences.some((w) => new RegExp(r.match, "i").test(w.Name)))
      .map((r) => mapWork(r as RawWork, cv, "cv")),
  ].sort((a, b) => {
    // current roles first, then by start date desc
    if ((a.period.end === null) !== (b.period.end === null)) return a.period.end === null ? -1 : 1;
    return b.period.start.localeCompare(a.period.start);
  });

  const projects: ProjectItem[] = snap.projects
    .map((p) => {
      const name = stripEmoji(p.Name);
      return {
        id: p.id,
        name,
        role: stripEmoji(p["Job Title"]),
        description: stripEmoji(p.Description),
        url: normalizeUrl(p.URL),
        tech: normalizeTech(p["Multi-select"]),
        featured: FEATURED_ORDER.includes(name),
      };
    })
    .sort((a, b) => {
      const ia = FEATURED_ORDER.indexOf(a.name);
      const ib = FEATURED_ORDER.indexOf(b.name);
      // Featured first in curated order; the rest alphabetically, because the Notion API
      // can't return the gallery's manual order (live and snapshot must render identically).
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || (ia === -1 ? a.name.localeCompare(b.name, "en") : 0);
    });

  const education: EducationItem[] = snap.page.education.map((e) => ({
    degree: e.degree,
    school: e.school,
    location: stripEmoji(e.location),
    period: { start: e.start.slice(0, 10), end: e.end?.slice(0, 10) ?? null },
    notes: e.notes,
  }));

  const labels = cv.languageLabels as Record<string, string>;

  return {
    profile: {
      name: "Yasser Zaky",
      firstName: "Yasser",
      initials: "YZ",
      headline: stripEmoji(snap.page.heading),
      summary: snap.page.summary,
      location: stripEmoji(snap.page.callouts.location),
      email: snap.page.callouts.email,
      avatar: { src: "/avatar.webp", alt: "Portrait of Yasser Zaky" },
      status: "Open to Senior / Staff Frontend roles",
      focus: ["Next.js", "React Server Components", "TypeScript", "Design Systems", "AI products"],
      links: {
        github: cv.github,
        // CV handle; Notion currently points to /in/yasserzakyw
        linkedin: cv.linkedin,
        website: cv.website,
      },
    },
    work,
    projects,
    skills: parseSkillLines(snap.page.skills),
    workingSkills: cv.workingSkills,
    education,
    languages: snap.languages.map((l) => ({
      name: l.Skill,
      level: starsToLevel(l.Level),
      label: labels[l.Skill] ?? "",
    })),
    meta: {
      source: opts.source,
      fetchedAt: opts.fetchedAt,
      notionEditedAt: snap._meta.pageLastEditedAt,
      renderedAt: opts.renderedAt.toISOString(),
    },
  };
};
