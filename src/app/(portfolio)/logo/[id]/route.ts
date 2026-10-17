import sharp from "sharp";

import { initials } from "@/src/components/portfolio/format";
import { freshLogoUrl, logoRows } from "@/src/lib/portfolio/resume/notionFiles";

/**
 * Logo proxy for work/project rows: Notion page icon or cover (signed URLs expire after ~1h) or the
 * site favicon. Prerendered for every known row at build time and regenerated at most hourly (ISR),
 * so visitors hit the CDN, not Notion (Hobby request cap). Images are normalised here once (fit in
 * 256px, WebP) and rendered with next/image `unoptimized`, avoiding a second /_next/image hop.
 * A Notion API failure throws (ISR keeps the last good logo); an unreachable image falls back to a
 * monogram (projects) or a transparent pixel (work) so a card never shows a broken image.
 */
export const revalidate = 3600;
export const dynamicParams = true;

export const generateStaticParams = async () => (await logoRows()).map(({ id }) => ({ id }));

const BOX = 256;
const TRANSPARENT_PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");

const monogram = (name: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${BOX}" height="${BOX}" viewBox="0 0 64 64"><rect width="64" height="64" fill="#FDB94D"/><text x="32" y="41" text-anchor="middle" font-family="Geist, Arial, sans-serif" font-size="24" font-weight="700" fill="#171717">${initials(name.replace(/[^\p{L}\p{N}\s()]/gu, "")) || "•"}</text></svg>`;

const image = (body: BodyInit, type: string) =>
  new Response(body, { headers: { "content-type": type, "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'" } });

export const GET = async (_req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const row = (await logoRows()).find((r) => r.id === id.replace(/-/g, ""));
  if (!row) return new Response("Not found", { status: 404 });

  const src = await freshLogoUrl(row); // Notion errors propagate on purpose
  try {
    if (!src) throw new Error("no source url");
    const res = await fetch(src, { signal: AbortSignal.timeout(8000), headers: { accept: "image/*" } });
    const type = (res.headers.get("content-type") ?? "").toLowerCase();
    if (!res.ok || !type.startsWith("image/")) throw new Error(`upstream ${res.status} ${type}`);
    const bytes = Buffer.from(await res.arrayBuffer());
    try {
      const out = await sharp(bytes, { density: 384 })
        .resize({ width: BOX, height: BOX, fit: "inside", withoutEnlargement: !type.includes("svg") })
        .webp({ quality: 80, effort: 6 })
        .toBuffer();
      return image(new Uint8Array(out), "image/webp");
    } catch {
      // formats sharp can't decode (e.g. .ico): browsers render them fine as-is
      return image(new Uint8Array(bytes), type);
    }
  } catch (error) {
    console.error(`[logo] ${row.kind} ${row.id}:`, error instanceof Error ? error.message : error);
    return row.kind === "project" ? image(monogram(row.name), "image/svg+xml") : image(new Uint8Array(TRANSPARENT_PNG), "image/png");
  }
};
