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

export const GET = async () => {
  const url = await freshAvatarUrl();
  if (!url) return new Response("No avatar in Notion", { status: 404 });
  const res = await fetch(url);
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || !type.startsWith("image/")) throw new Error(`Avatar fetch failed (${res.status} ${type})`);
  const original = Buffer.from(await res.arrayBuffer());
  try {
    const out = await sharp(original).rotate().resize(SIZE, SIZE, { fit: "cover", position: "attention" }).webp({ quality: 82, effort: 6 }).toBuffer();
    return new Response(new Uint8Array(out), { headers: { "content-type": "image/webp" } });
  } catch {
    return new Response(new Uint8Array(original), { headers: { "content-type": type } });
  }
};
