import type { MetadataRoute } from "next";

import { SITE } from "@/src/lib/portfolio/site";

// Site chrome only (resume content stays in Notion). Icons match app/icon.svg + apple-icon.png.
const manifest = (): MetadataRoute.Manifest => {
  const host = new URL(SITE.url).host;
  return {
    name: host,
    short_name: "YZ",
    start_url: "/",
    scope: "/",
    display: "browser",
    lang: "en",
    dir: "ltr",
    theme_color: SITE.themeColor.dark,
    background_color: SITE.themeColor.dark,
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
};

export default manifest;
