import { SITE } from "@/src/lib/portfolio/site";

/** GA4 measurement id (G-XXXXXXXXXX). Public by design: it appears in every page's HTML. */
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID?.trim() || undefined;

/**
 * GA4 runs only on the production deployment (the same rule as indexing), so previews and local dev
 * never add visits to the reports.
 */
export const analyticsEnabled = SITE.indexable && Boolean(GA_MEASUREMENT_ID);

/**
 * Google Search Console HTML-tag verification: the `content` value of the meta tag Search Console shows
 * (not the whole tag). Not needed when the site is verified as a Domain property via DNS.
 */
export const GOOGLE_SITE_VERIFICATION = process.env.GOOGLE_SITE_VERIFICATION?.trim() || undefined;
