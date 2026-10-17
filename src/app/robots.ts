import type { MetadataRoute } from "next";

import { SITE } from "@/src/lib/portfolio/site";

/** Production: index the portfolio, keep API/proxy routes out. Previews and dev: block everything. */
const robots = (): MetadataRoute.Robots =>
  SITE.indexable
    ? {
        rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }],
        sitemap: `${SITE.url}/sitemap.xml`,
      }
    : { rules: [{ userAgent: "*", disallow: "/" }] };

export default robots;
