/** Normalised resume model. Every section of the portfolio renders from this shape. */
export interface Resume {
  profile: Profile;
  work: WorkItem[];
  projects: ProjectItem[];
  skills: SkillGroup[];
  workingSkills: string[];
  education: EducationItem[];
  languages: LanguageItem[];
  meta: ResumeMeta;
}

export interface Profile {
  name: string;
  firstName: string;
  initials: string;
  headline: string;
  summary: string;
  location: string;
  email: string;
  avatar: { src: string; alt: string } | null;
  status: string;
  focus: string[];
  links: {
    github: string;
    linkedin: string;
    website?: string;
  };
}

export interface YearMonth {
  /** ISO date `YYYY-MM-DD` */
  start: string;
  /** ISO date, or null for "present" */
  end: string | null;
}

export interface WorkItem {
  id: string;
  company: string;
  title: string;
  location: string;
  period: YearMonth;
  url: string | null;
  tech: string[];
  highlights: string[];
  source: "notion" | "cv";
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  description: string;
  url: string | null;
  tech: string[];
  featured: boolean;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface EducationItem {
  degree: string;
  school: string;
  location: string;
  period: YearMonth;
  notes: string[];
}

export interface LanguageItem {
  name: string;
  /** 1-5, from the Notion star rating */
  level: number;
  label: string;
}

export interface ResumeMeta {
  source: "notion-snapshot" | "notion-live";
  /** When the content was read from Notion (ISO). */
  fetchedAt: string;
  /** When the Notion page was last edited (ISO). */
  notionEditedAt: string;
  /** When this server render produced the data (ISO); the "last revalidated" time. */
  renderedAt: string;
}
