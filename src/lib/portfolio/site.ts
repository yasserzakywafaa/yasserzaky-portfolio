/** Site config only: no resume content lives here (that all comes from Notion via getResume()). */
const PRODUCTION_URL = "https://yasserzaky.com";

/**
 * Only the production deployment is indexable. Vercel previews (VERCEL_ENV=preview) and
 * development are noindex. Off Vercel, a production build (`next start`) counts as production.
 */
const isProductionDeploy = process.env.VERCEL_ENV
  ? process.env.VERCEL_ENV === "production"
  : process.env.NODE_ENV === "production";

export const SITE = {
  /** Canonical origin (metadataBase, canonical, sitemap, JSON-LD). Override with NEXT_PUBLIC_APP_URL. */
  url: (process.env.NEXT_PUBLIC_APP_URL?.trim() || PRODUCTION_URL).replace(/\/$/, ""),
  /** Whether search engines may index this deployment. */
  indexable: isProductionDeploy,
  /** ISR window for the Notion-backed page, in seconds. */
  revalidateSeconds: 3600,
  /** Browser chrome colours, matching the portfolio backgrounds. */
  themeColor: { light: "#ffffff", dark: "#000000" },
} as const;
