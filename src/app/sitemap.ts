import type { MetadataRoute } from "next";
import { SITE } from "@/src/lib/portfolio/site";

const sitemap = (): MetadataRoute.Sitemap => [
  { url: SITE.url, changeFrequency: "weekly", priority: 1 },
];

export default sitemap;
