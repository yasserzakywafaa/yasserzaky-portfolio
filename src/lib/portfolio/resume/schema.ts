import { z } from "zod";

/**
 * Raw resume content as read from Notion (property names and emoji prefixes untouched).
 * Deliberately lenient: anything optional in Notion is optional here, and the UI hides
 * what is missing. Only a page with no title (i.e. not the Resume page) is rejected.
 */
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}/, "expected ISO date");
const period = z.object({ start: isoDate, end: isoDate.nullish() }).nullable();

export const rawWorkSchema = z.object({
  id: z.string().min(1),
  Name: z.string().min(1),
  "Job Title": z.string().default(""),
  Location: z.array(z.string()).default([]),
  "Start Date": period,
  URL: z.string().nullish(),
  "Multi-select": z.array(z.string()).default([]),
  /** Bulleted list items in the row's page body. */
  highlights: z.array(z.string()).default([]),
  iconSource: z.enum(["icon", "cover", "favicon"]).nullable().default(null),
  /** Cache-busting key for /logo/<id>?v= (changes when the icon/cover file or the row URL changes). */
  logoVersion: z.string().nullable().default(null),
  /** Logo source URL (Notion signed URL or resolved favicon). Server-only: used by /logo, never rendered. */
  logoUrl: z.string().nullable().default(null),
});

export const rawProjectSchema = z.object({
  id: z.string().min(1),
  Name: z.string().min(1),
  "Job Title": z.string().default(""),
  Description: z.string().default(""),
  URL: z.string().nullish(),
  "Multi-select": z.array(z.string()).default([]),
  /** `Featured` checkbox; null when the database has no such property. */
  featured: z.boolean().nullable(),
  /** `Order` number; null when absent. */
  order: z.number().nullable(),
  createdAt: z.string(),
  /**
   * Where the card logo comes from: the row's page icon (file/external), else its cover, else the
   * favicon of the project URL (discovered by the /logo proxy), else null (no logo tile). Never a signed URL.
   */
  iconSource: z.enum(["icon", "cover", "favicon"]).nullable().default(null),
  logoVersion: z.string().nullable().default(null),
  /** Logo source URL (Notion signed URL or resolved favicon). Server-only: used by /logo, never rendered. */
  logoUrl: z.string().nullable().default(null),
});

export const rawLanguageSchema = z.object({
  Skill: z.string().min(1),
  Level: z.string().default(""),
  /** Optional `Proficiency` property (e.g. "Native"). */
  Proficiency: z.string().default(""),
});

export const rawEducationSchema = z.object({
  degree: z.string().min(1),
  school: z.string().default(""),
  period,
  location: z.string().default(""),
  notes: z.array(z.string()).default([]),
});

export const rawResumeSchema = z.object({
  _meta: z.object({
    rootPageId: z.string(),
    pageLastEditedAt: z.string(),
    fetchedAt: z.string(),
    /** Data source ids of the work / projects databases (server-only; for the file-URL refresh). */
    dataSources: z.object({ work: z.string().nullable(), projects: z.string().nullable() }).optional(),
  }),
  page: z.object({
    /** Page title, e.g. "Jane Doe - Resume". */
    title: z.string().min(1),
    hasAvatar: z.boolean(),
    /** Cache-busting key for /avatar?v= (changes when the page icon is replaced). */
    avatarVersion: z.string().nullable().default(null),
    /** Page icon URL (Notion signed URL). Server-only: used by /avatar, never rendered. */
    avatarUrl: z.string().nullable().default(null),
    heading: z.string().default(""),
    summary: z.string().default(""),
    callouts: z.object({
      email: z.email().nullable(),
      linkedin: z.string().nullable(),
      github: z.string().nullable(),
      website: z.string().nullable(),
      location: z.string().default(""),
      status: z.string().default(""),
      focus: z.string().default(""),
      contact: z.string().default(""),
    }),
    education: z.array(rawEducationSchema).default([]),
    skills: z.array(z.string()).default([]),
  }),
  workExperiences: z.array(rawWorkSchema).default([]),
  projects: z.array(rawProjectSchema).default([]),
  languages: z.array(rawLanguageSchema).default([]),
  /** PDF file blocks on the page (block ids are stable; signed URLs are fetched by /resume; `version` busts its CDN cache). */
  resumeFiles: z
    .array(z.object({ blockId: z.string().min(1), label: z.string(), fileName: z.string(), version: z.string().nullable().default(null), url: z.string().nullable().default(null) }))
    .default([]),
});

export type RawResume = z.infer<typeof rawResumeSchema>;
export type ResumeFile = RawResume["resumeFiles"][number];
export type RawWork = z.infer<typeof rawWorkSchema>;
