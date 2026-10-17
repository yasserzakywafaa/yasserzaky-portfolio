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
import type notionSnapshotJson from "./fixtures/notion-snapshot.json";

export type NotionSnapshot = typeof notionSnapshotJson;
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

type RawWork = NotionSnapshot["workExperiences"][number] | CvSupplement["extraWork"][number];

const mapWork = (row: RawWork, cv: CvSupplement, source: WorkItem["source"]): WorkItem => {
  const company = stripEmoji(row.Name);
  const highlights =
    Object.entries(cv.highlights as Record<string, string[]>).find(([k]) => stripEmoji(k) === company)?.[1] ?? [];
  return {
    id: row.id,
    company,
    title: stripEmoji(row["Job Title"]),
    location: row.Location.map(normalizeLocation).join(" · "),
    period: { start: row["Start Date"].start, end: row["Start Date"].end ?? null },
    url: normalizeUrl(row.URL),
    tech: normalizeTech(row["Multi-select"]),
    highlights,
    source,
  };
};

export const mapNotionSnapshot = (
  snap: NotionSnapshot,
  cv: CvSupplement,
  renderedAt: Date,
): Resume => {
  const work = [
    ...snap.workExperiences.map((r) => mapWork(r, cv, "notion")),
    ...cv.extraWork.map((r) => mapWork(r, cv, "cv")),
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
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

  const education: EducationItem[] = snap.page.education.map((e) => ({
    degree: e.degree,
    school: e.school,
    location: stripEmoji(e.location),
    period: { start: e.start, end: e.end },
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
      source: "notion-snapshot",
      fetchedAt: snap._meta.snapshotAt,
      notionEditedAt: snap._meta.pageLastEditedAt,
      renderedAt: renderedAt.toISOString(),
    },
  };
};
