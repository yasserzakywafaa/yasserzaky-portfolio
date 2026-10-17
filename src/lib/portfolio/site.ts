/** Site config only: no resume content lives here (that all comes from Notion via getResume()). */
export const SITE = {
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:1601",
  /** ISR window for the Notion-backed page, in seconds. */
  revalidateSeconds: 3600,
} as const;
