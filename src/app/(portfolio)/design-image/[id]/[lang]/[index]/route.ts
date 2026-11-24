import sharp from "sharp";

import { designImageKey, MAX_DESIGN_IMAGES, type DesignLang } from "@/src/lib/portfolio/resume/mapResume";
import { fetchUpstream, fileResponse, getFile, SHORT_CDN } from "@/src/lib/portfolio/resume/notionFiles";

/**
 * Image proxy for the /design page: one EN or AR image of a "Design Samples" row (Notion `EN` / `AR`
 * files, signed URLs that expire after ~1h). Same model as /logo: the URL comes from the shared file
 * manifest, the processed bytes are kept in the Runtime Cache, and a `?v=` that matches the current
 * file is cached immutably at the CDN. Normalised to WebP, at most MAX_WIDTH wide (2x a grid cell).
 */
const MAX_WIDTH = 1600;
const ROW_ID = /^[0-9a-f]{32}$/;
const LANGS = new Set<DesignLang>(["en", "ar"]);

const notFound = () => new Response("Not found", { status: 404, headers: { "cache-control": SHORT_CDN } });

export const GET = async (request: Request, { params }: { params: Promise<{ id: string; lang: string; index: string }> }) => {
  const p = await params;
  const id = p.id.replace(/-/g, "").toLowerCase();
  const lang = p.lang as DesignLang;
  const index = Number(p.index);
  if (!ROW_ID.test(id) || !LANGS.has(lang) || !/^\d{1,2}$/.test(p.index) || index >= MAX_DESIGN_IMAGES) return notFound();

  const key = designImageKey(id, lang, index);
  const result = await getFile(
    request,
    `design:${key}`,
    (m) => m.designs?.[key],
    async (ref) => {
      const res = await fetchUpstream(ref.url, (r) => r.ok && (r.headers.get("content-type") ?? "").toLowerCase().startsWith("image/"));
      const bytes = Buffer.from(await res.arrayBuffer());
      const out = await sharp(bytes)
        .resize({ width: MAX_WIDTH, withoutEnlargement: true })
        .webp({ quality: 84, effort: 5 })
        .toBuffer();
      return { bytes: new Uint8Array(out), type: "image/webp" };
    },
  );
  return fileResponse(request, result, "design-image", () => ({ "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'" }));
};
