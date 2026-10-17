import { z } from "zod";

/**
 * Raw resume content as it exists in Notion (property names and emoji prefixes untouched).
 * Both sources produce this shape: the committed snapshot JSON and the live Notion API reader.
 * The mapper then normalises it into the typed `Resume`.
 */
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}/, "expected ISO date");

export const rawWorkSchema = z.object({
  id: z.string().min(1),
  Name: z.string().min(1),
  "Job Title": z.string(),
  Location: z.array(z.string()),
  "Start Date": z.object({ start: isoDate, end: isoDate.nullish() }),
  URL: z.string().nullish(),
  "Multi-select": z.array(z.string()),
});

export const rawProjectSchema = z.object({
  id: z.string().min(1),
  Name: z.string().min(1),
  "Job Title": z.string(),
  Description: z.string(),
  URL: z.string().nullish(),
  "Multi-select": z.array(z.string()),
});

export const rawLanguageSchema = z.object({
  Skill: z.string().min(1),
  Level: z.string(),
});

export const rawEducationSchema = z.object({
  degree: z.string().min(1),
  school: z.string().min(1),
  start: isoDate,
  end: isoDate.nullable(),
  location: z.string(),
  notes: z.array(z.string()),
});

export const rawResumeSchema = z.object({
  _meta: z.object({
    source: z.string().optional(),
    rootPageId: z.string(),
    pageLastEditedAt: z.string(),
    snapshotAt: z.string(),
    note: z.string().optional(),
  }),
  page: z.object({
    title: z.string().optional(),
    heading: z.string().min(1),
    summary: z.string().min(1),
    callouts: z.object({
      email: z.email(),
      linkedin: z.string().nullish(),
      location: z.string().min(1),
    }),
    education: z.array(rawEducationSchema),
    skills: z.array(z.string()).min(1),
  }),
  workExperiences: z.array(rawWorkSchema).min(1),
  projects: z.array(rawProjectSchema),
  languages: z.array(rawLanguageSchema),
});

export type RawResume = z.infer<typeof rawResumeSchema>;
export type RawWork = z.infer<typeof rawWorkSchema>;
