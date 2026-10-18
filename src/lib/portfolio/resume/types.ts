/**
 * Normalised resume model. Every section of the portfolio renders from this shape, and every
 * value comes from Notion. Optional values are null/empty and the UI hides them.
 */
export interface Resume {
  profile: Profile;
  work: WorkItem[];
  projects: ProjectItem[];
  skills: SkillGroup[];
  education: EducationItem[];
  languages: LanguageItem[];
  /** Resume PDFs from the Notion page, served fresh through /resume routes. */
  resumes: ResumeLink[];
  meta: ResumeMeta;
}

export interface ResumeLink {
  /** Site route that proxies the Notion file, versioned: e.g. "/resume?v=…" or "/resume/plain?v=…". */
  href: string;
  /** Same file with `download=1` (Content-Disposition: attachment). */
  downloadHref: string;
  label: string;
  fileName: string;
}

export interface Profile {
  name: string;
  firstName: string;
  initials: string;
  headline: string;
  summary: string;
  location: string;
  email: string | null;
  avatar: { src: string; alt: string } | null;
  /** Hero status pill (🟢 callout). */
  status: string | null;
  /** Hero focus chips (🏷️ callout). */
  focus: string[];
  /** Contact section blurb (💬 callout). */
  contactNote: string | null;
  links: {
    github: string | null;
    linkedin: string | null;
    website: string | null;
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
  period: YearMonth | null;
  url: string | null;
  tech: string[];
  highlights: string[];
  /** Real company logo from Notion (row icon/cover) or the company favicon; null -> no avatar. */
  logo: { src: string; alt: string } | null;
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  description: string;
  url: string | null;
  tech: string[];
  featured: boolean;
  /** Proxied logo (`/project-icon/<id>`), or null -> the card renders an initials monogram. */
  icon: { src: string; alt: string } | null;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface EducationItem {
  degree: string;
  school: string;
  location: string;
  period: YearMonth | null;
  notes: string[];
}

export interface LanguageItem {
  name: string;
  /** 0-5, from the Notion star rating */
  level: number;
  /** Optional `Proficiency` label; "" when absent. */
  label: string;
}

export interface ResumeMeta {
  /** When the content was read from Notion (ISO). */
  fetchedAt: string;
  /** When the Notion page was last edited (ISO). */
  notionEditedAt: string;
  /** When this request rendered the page (ISO); Notion is read live on every request. */
  renderedAt: string;
}
