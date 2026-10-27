import sharp from "sharp";

import { fetchUpstream, fileResponse, getFile, SHORT_CDN } from "@/src/lib/portfolio/resume/notionFiles";

/**
 * Logo proxy for work/project rows: the row's Notion page icon or cover (signed URLs expire after ~1h)
 * or the favicon of its URL. The page links `/logo/<id>?v=<version>` only for rows that really have a
 * logo (no logo -> no avatar, never an initials tile). A matching `v` is cached immutably at the CDN.
 * The source URL comes from the shared file manifest (one Notion refresh for all images, never one per
 * logo) and the processed bytes are kept in the Runtime Cache, so a CDN miss needs neither Notion nor
 * the image host, and a failure serves the last good logo. Normalised to fit 256px WebP.
 */
const BOX = 256;

const ROW_ID = /^[0-9a-f]{32}$/;

export const GET = async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
  const id = (await params).id.replace(/-/g, "").toLowerCase();
  if (!ROW_ID.test(id)) return new Response("Not found", { status: 404, headers: { "cache-control": SHORT_CDN } });

  const result = await getFile(
    request,
    `logo:${id}`,
    (m) => m.logos[id],
    async (ref) => {
      const res = await fetchUpstream(ref.url, (r) => r.ok && (r.headers.get("content-type") ?? "").toLowerCase().startsWith("image/"));
      const type = (res.headers.get("content-type") ?? "").toLowerCase();
      const bytes = Buffer.from(await res.arrayBuffer());
      try {
        const out = await sharp(bytes, { density: 384 })
          .resize({ width: BOX, height: BOX, fit: "inside", withoutEnlargement: !type.includes("svg") })
          .webp({ quality: 80, effort: 6 })
          .toBuffer();
        return { bytes: new Uint8Array(out), type: "image/webp" };
      } catch {
        // formats sharp can't decode (e.g. .ico): browsers render them fine as-is
        return { bytes: new Uint8Array(bytes), type };
      }
    },
  );
  return fileResponse(request, result, "logo", () => ({ "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'" }));
};
