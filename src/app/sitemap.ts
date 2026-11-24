import type { MetadataRoute } from "next";

import { SITE } from "@/src/lib/portfolio/site";

/**
 * Indexable pages: "/" and "/design" (bilingual design samples). /resume (the PDF) is linked from "/" and
 * crawlable on its own. /design is listed even before it has samples; it answers 404 until Notion has them.
 */
const sitemap = (): MetadataRoute.Sitemap =>
  SITE.indexable
    ? [
        { url: `${SITE.url}/`, changeFrequency: "weekly", priority: 1 },
        { url: `${SITE.url}/design`, changeFrequency: "weekly", priority: 0.8 },
      ]
    : [];

export default sitemap;
