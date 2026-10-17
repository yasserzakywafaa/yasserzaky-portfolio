export const SITE = {
  name: "Yasser Zaky",
  title: "Yasser Zaky · Senior Frontend Engineer",
  description:
    "Senior Frontend Engineer with 9+ years of React & TypeScript. I build fast Next.js products, design systems and AI-powered web apps. Based in Faro, Portugal.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:1601",
  repoUrl: "https://github.com/yasserzakywafaa",
  /** ISR window for the Notion-backed page, in seconds. */
  revalidateSeconds: 3600,
} as const;
