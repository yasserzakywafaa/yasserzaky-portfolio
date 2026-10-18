import sharp from "sharp";

import { initials } from "@/src/components/portfolio/format";
import { fileCacheControl, freshRowLogo, NO_STORE } from "@/src/lib/portfolio/resume/notionFiles";

/**
 * Logo proxy for work/project rows: the row's Notion page icon or cover (signed URLs expire after ~1h)
 * or the favicon of its URL. The page links `/logo/<id>?v=<version>`; a matching `v` is cached
 * immutably at the CDN, so visitors rarely reach Notion and a changed logo shows up on the next render.
 * Images are normalised to fit 256px WebP and rendered with next/image `unoptimized`.
 * A Notion API failure (e.g. rate limit) answers an uncached blank tile; an unreachable image falls back to a
 * monogram tile.
 */
const BOX = 256;

const monogram = (name: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${BOX}" height="${BOX}" viewBox="0 0 64 64"><rect width="64" height="64" fill="#FDB94D"/><text x="32" y="41" text-anchor="middle" font-family="Geist, Arial, sans-serif" font-size="24" font-weight="700" fill="#171717">${initials(name.replace(/[^\p{L}\p{N}\s()]/gu, "")) || "•"}</text></svg>`;

const image = (body: BodyInit, type: string, cacheControl: string) =>
  new Response(body, {
    headers: { "content-type": type, "cache-control": cacheControl, "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'" },
  });

const ROW_ID = /^[0-9a-f]{32}$/;

export const GET = async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
  const id = (await params).id.replace(/-/g, "").toLowerCase();
  if (!ROW_ID.test(id)) return new Response("Not found", { status: 404 });

  let row: Awaited<ReturnType<typeof freshRowLogo>>;
  try {
    row = await freshRowLogo(id);
  } catch (error) {
    const status = (error as { status?: number }).status;
    if (status === 404 || status === 400) return new Response("Not found", { status: 404, headers: { "cache-control": "public, max-age=0, s-maxage=60" } });
    console.error(`[logo] ${id}:`, error instanceof Error ? error.message : error);
    // Notion down or rate-limited: a neutral, uncached tile so a card never shows a broken image.
    return image(monogram(""), "image/svg+xml", NO_STORE);
  }
  if (!row || !row.source) return new Response("Not found", { status: 404, headers: { "cache-control": "public, max-age=0, s-maxage=60" } });

  const cacheControl = fileCacheControl(request, row.version);
  try {
    if (!row.url) throw new Error("no source url");
    const res = await fetch(row.url, { signal: AbortSignal.timeout(8000), headers: { accept: "image/*" } });
    const type = (res.headers.get("content-type") ?? "").toLowerCase();
    if (!res.ok || !type.startsWith("image/")) throw new Error(`upstream ${res.status} ${type}`);
    const bytes = Buffer.from(await res.arrayBuffer());
    try {
      const out = await sharp(bytes, { density: 384 })
        .resize({ width: BOX, height: BOX, fit: "inside", withoutEnlargement: !type.includes("svg") })
        .webp({ quality: 80, effort: 6 })
        .toBuffer();
      return image(new Uint8Array(out), "image/webp", cacheControl);
    } catch {
      // formats sharp can't decode (e.g. .ico): browsers render them fine as-is
      return image(new Uint8Array(bytes), type, cacheControl);
    }
  } catch (error) {
    console.error(`[logo] ${row.source} ${id}:`, error instanceof Error ? error.message : error);
    // Short cache so a site that comes back gets its real logo soon.
    return image(monogram(row.name), "image/svg+xml", "public, max-age=0, s-maxage=600");
  }
};
