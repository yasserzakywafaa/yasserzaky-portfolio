import { MetadataRoute } from "next";
import { black } from "../lib/application/shared/themes";

const manifest = async (): Promise<MetadataRoute.Manifest> => {
  return {
    dir: "ltr",
    start_url: "/",
    name: "Next.js API Boilerplate",
    short_name: "Next Boilerplate",
    description:
      "A neutral Next.js starter with MUI, server actions, and OpenRouter-powered AI requests.",

    display: "standalone",
    orientation: "portrait",
    lang: "en",
    display_override: ["fullscreen"],

    theme_color: black,
    background_color: black,
    icons: [
      {
        src: "/icons/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
    shortcuts: [],
    related_applications: [],
    scope: "/",
  };
};

export default manifest;
