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
  /** /design page: the "Design …" section of the Notion page + the "Design Samples" database. */
  design: DesignPortfolio;
  /** "AI agents & automation" section: the agents/workflows database + its optional heading/intro. */
  agents: AgentsPortfolio;
  meta: ResumeMeta;
}

export interface AgentsPortfolio {
  /** Heading and intro paragraph; null when the Notion page has neither an agents H2 nor an agents database. */
  section: { title: string; intro: string } | null;
  /** Published rows, in Notion `Order`. */
  items: AgentItem[];
}

export interface AgentItem {
  id: string;
  name: string;
  /** Row's `Type` select (e.g. "Scheduled agent"); "" when absent. */
  type: string;
  description: string;
  /** Free text, e.g. "Daily 07:00". "" when absent. */
  schedule: string;
  outcome: string;
  url: string | null;
  /** SDKs, models and services, in the row's `Tools` order. */
  tools: AgentTool[];
}

export interface AgentTool {
  name: string;
  /** Logo from the "AI Tools" database row with the same name (`/logo/<id>?v=…`); null -> name only. */
  icon: { src: string; alt: string } | null;
  /** The tool's website from that row; null when the tool has no row or no URL. */
  url: string | null;
}

export interface DesignPortfolio {
  /** Heading, English intro and Arabic intro; null when the Notion page has no design section. */
  section: { title: string; intro: string; introAr: string } | null;
  /** Published rows that have at least one image, in Notion `Order`. */
  samples: DesignSample[];
}

export interface DesignImage {
  /** Versioned proxy route `/design-image/<id>/<lang>/<index>?v=…` (Notion file URLs expire). */
  src: string;
  alt: string;
  /** Intrinsic size parsed from the row's `Size` (e.g. "1080×1080"), for layout without shift. */
  width: number | null;
  height: number | null;
}

export interface DesignSample {
  id: string;
  name: string;
  product: string;
  format: string;
  size: string;
  description: string;
  descriptionAr: string;
  figmaUrl: string | null;
  /** `embed.figma.com` URL when the row's `Embed` box is ticked and the Figma URL is a figma.com design link. */
  embedUrl: string | null;
  en: DesignImage[];
  ar: DesignImage[];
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
  /** Proxied logo (`/project-icon/<id>`), or null -> no logo tile (never an initials monogram). */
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
  /** When this render (ISR regeneration) produced the page (ISO). */
  renderedAt: string;
}
