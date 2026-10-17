import type { MetadataRoute } from "next";

import { SITE } from "@/src/lib/portfolio/site";

/** One indexable page. /resume (the PDF) is linked from it and crawlable on its own. */
const sitemap = (): MetadataRoute.Sitemap =>
  SITE.indexable ? [{ url: `${SITE.url}/`, changeFrequency: "weekly", priority: 1 }] : [];

export default sitemap;
