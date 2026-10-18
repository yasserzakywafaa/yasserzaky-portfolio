import sharp from "sharp";

import { cachedRaw, fetchFromSources, fileCacheControl, freshAvatar, NO_STORE } from "@/src/lib/portfolio/resume/notionFiles";

/**
 * The Notion page icon is the portrait. Notion file URLs expire (~1h), so the page never links them:
 * it links `/avatar?v=<version of the icon file>`. This handler takes the URL from the shared cached
 * Notion read (no Notion call), falling back to a fresh lookup if that URL has expired.
 * A matching `v` is cached immutably (CDN + browser); replacing the icon in Notion changes `v` on the
 * next page render, so the new photo shows up immediately without purging anything.
 * The image is normalised here to a 464px WebP (2x the largest 232px slot) and rendered with next/image
 * `unoptimized`: one cached CDN request, no /_next/image hop (Vercel Hobby quotas).
 */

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

export const GET = async (request: Request) => {
  let version: string | null = null;
  let original: Buffer;
  let type: string;
  try {
    const raw = await cachedRaw();
    const v = new URL(request.url).searchParams.get("v");
    // The proxies' copy can be up to 45 min old: a new photo (new `v`) is looked up fresh.
    const cached = raw && (!v || v === raw.page.avatarVersion) ? raw.page : null;
    version = cached?.avatarVersion ?? null;
    const res = await fetchFromSources(
      [
        async () => cached?.avatarUrl,
        async () => {
          const fresh = await freshAvatar();
          version = fresh.version;
          return fresh.url;
        },
      ],
      (r) => r.ok && (r.headers.get("content-type") ?? "").startsWith("image/"),
    );
    type = res.headers.get("content-type") ?? "";
    original = Buffer.from(await res.arrayBuffer());
  } catch (error) {
    console.error("[avatar]", error instanceof Error ? error.message : error);
    return new Response("Avatar temporarily unavailable", { status: 503, headers: { "cache-control": NO_STORE, "retry-after": "60" } });
  }
  const headers = { "cache-control": fileCacheControl(request, version), "x-content-type-options": "nosniff" };
  try {
    const crop = await inscribedSquare(original);
    const base = crop ? sharp(original).extract(crop) : sharp(original).rotate();
    const out = await base.resize(SIZE, SIZE, { fit: "cover", position: "attention" }).webp({ quality: 82, effort: 6 }).toBuffer();
    return new Response(new Uint8Array(out), { headers: { ...headers, "content-type": "image/webp" } });
  } catch {
    return new Response(new Uint8Array(original), { headers: { ...headers, "content-type": type } });
  }
};
