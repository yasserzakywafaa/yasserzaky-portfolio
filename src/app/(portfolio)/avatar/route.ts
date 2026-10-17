import sharp from "sharp";

import { freshAvatarUrl } from "@/src/lib/portfolio/resume/notionFiles";

/**
 * The Notion page icon is the portrait. Notion file URLs expire (~1h), so the page never links them:
 * this route is static + ISR (1h) and re-fetches a fresh signed URL on regeneration. If Notion fails
 * during revalidation the throw keeps the last good image.
 * The original upload is ~1.5 MB / 1280px; it is normalised here once to a 464px WebP (2x the
 * largest 232px slot) and rendered with next/image `unoptimized`: one cached CDN request, no
 * /_next/image hop (Vercel Hobby image/request quotas), and a ~20 KB LCP-adjacent download.
 */
export const revalidate = 3600;

const SIZE = 464;

/**
 * The current Notion icon is a pre-cut circle (1280px, transparent corners). The site frame is square
 * (pixel style), so a circular source is cropped to the circle's inscribed square (side = d/√2, a hair
 * inside so no anti-aliased edge shows). A square photo uploaded later is used as-is.
 */
const inscribedSquare = async (img: Buffer) => {
  const meta = await sharp(img).metadata();
  const w = meta.width ?? 0;
  const h = meta.height ?? 0;
  if (!meta.hasAlpha || !w || Math.abs(w - h) > 2) return null;
  const { data } = await sharp(img).ensureAlpha().resize(16, 16, { fit: "fill" }).raw().toBuffer({ resolveWithObject: true });
  const alpha = (x: number, y: number) => data[(y * 16 + x) * 4 + 3] ?? 255;
  const cornersClear = [alpha(0, 0), alpha(15, 0), alpha(0, 15), alpha(15, 15)].every((a) => a < 16);
  if (!cornersClear || alpha(8, 8) < 240) return null;
  const d = Math.min(w, h);
  const side = Math.floor((d / Math.SQRT2) * 0.995);
  const offset = Math.floor((d - side) / 2);
  return { left: offset, top: offset, width: side, height: side };
};

export const GET = async () => {
  const url = await freshAvatarUrl();
  if (!url) return new Response("No avatar in Notion", { status: 404 });
  const res = await fetch(url);
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || !type.startsWith("image/")) throw new Error(`Avatar fetch failed (${res.status} ${type})`);
  const original = Buffer.from(await res.arrayBuffer());
  try {
    const crop = await inscribedSquare(original);
    const base = crop ? sharp(original).extract(crop) : sharp(original).rotate();
    const out = await base.resize(SIZE, SIZE, { fit: "cover", position: "attention" }).webp({ quality: 82, effort: 6 }).toBuffer();
    return new Response(new Uint8Array(out), { headers: { "content-type": "image/webp" } });
  } catch {
    return new Response(new Uint8Array(original), { headers: { "content-type": type } });
  }
};
