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

/** One image of a `Files & media` property (EN / AR). `url` is signed and server-only (used by /design-image). */
export const rawDesignImageSchema = z.object({
  name: z.string().default(""),
  version: z.string().nullable().default(null),
  url: z.string().nullable().default(null),
});

/** A row of the "Design Samples" database (Notion property names kept as-is). */
export const rawDesignSampleSchema = z.object({
  id: z.string().min(1),
  Name: z.string().min(1),
  Product: z.string().default(""),
  Format: z.string().default(""),
  Size: z.string().default(""),
  Description: z.string().default(""),
  "Arabic Description": z.string().default(""),
  "Figma URL": z.string().nullish(),
  /** `Embed` checkbox: show a lazy Figma iframe. */
  embed: z.boolean().default(false),
  /** `Published` checkbox; null when the database has no such property (then every row with images shows). */
  published: z.boolean().nullable().default(null),
  order: z.number().nullable().default(null),
  createdAt: z.string(),
  en: z.array(rawDesignImageSchema).default([]),
  ar: z.array(rawDesignImageSchema).default([]),
});

/** The "Design …" H2 section of the page: heading, first English paragraph, first Arabic paragraph. */
export const rawDesignSectionSchema = z.object({
  title: z.string().min(1),
  intro: z.string().default(""),
  introAr: z.string().default(""),
});

/** A row of the agents / automations database (Notion property names kept as-is). */
export const rawAgentSchema = z.object({
  id: z.string().min(1),
  Name: z.string().min(1),
  /** `Type` select. */
  Type: z.string().default(""),
  Description: z.string().default(""),
  /** `Schedule` text or select, e.g. "Daily 07:00". */
  Schedule: z.string().default(""),
  Outcome: z.string().default(""),
  URL: z.string().nullish(),
  /** `Tools` multi-select (falls back to `Multi-select`). */
  Tools: z.array(z.string()).default([]),
  /** `Published` checkbox; null when the database has no such property (then every row shows). */
  published: z.boolean().nullable().default(null),
  order: z.number().nullable().default(null),
  createdAt: z.string(),
});

/**
 * A row of the "AI Tools" database: one row per tool, so its icon is set once and every agent card that
 * tags the tool (by name, in `Tools`) shows it. Icon: the row's page icon, else its cover, else the
 * favicon of its `URL` (same rules and /logo proxy as work and project logos).
 */
export const rawToolSchema = z.object({
  id: z.string().min(1),
  Name: z.string().min(1),
  URL: z.string().nullish(),
  iconSource: z.enum(["icon", "cover", "favicon"]).nullable().default(null),
  logoVersion: z.string().nullable().default(null),
  /** Logo source URL (Notion signed URL or resolved favicon). Server-only: used by /logo, never rendered. */
  logoUrl: z.string().nullable().default(null),
});

/** The agents H2 (or the database title) and the first paragraph under it. */
export const rawAgentsSectionSchema = z.object({
  title: z.string().min(1),
  intro: z.string().default(""),
});

export const rawResumeSchema = z.object({
  _meta: z.object({
    rootPageId: z.string(),
    pageLastEditedAt: z.string(),
    fetchedAt: z.string(),
    /** Data source ids of the work / projects / design databases (server-only; for the file-URL refresh). */
    dataSources: z
      .object({ work: z.string().nullable(), projects: z.string().nullable(), designs: z.string().nullable().optional(), tools: z.string().nullable().optional() })
      .optional(),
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
    design: rawDesignSectionSchema.nullable().default(null),
    agents: rawAgentsSectionSchema.nullable().default(null),
  }),
  workExperiences: z.array(rawWorkSchema).default([]),
  designSamples: z.array(rawDesignSampleSchema).default([]),
  agents: z.array(rawAgentSchema).default([]),
  tools: z.array(rawToolSchema).default([]),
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
export type RawDesignSample = z.infer<typeof rawDesignSampleSchema>;
export type RawAgent = z.infer<typeof rawAgentSchema>;
export type RawTool = z.infer<typeof rawToolSchema>;
