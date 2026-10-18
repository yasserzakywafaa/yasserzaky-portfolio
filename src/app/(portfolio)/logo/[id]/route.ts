import sharp from "sharp";

import { cachedRaw, fetchFromSources, fileCacheControl, freshRowLogo, NO_STORE } from "@/src/lib/portfolio/resume/notionFiles";

/**
 * Logo proxy for work/project rows: the row's Notion page icon or cover (signed URLs expire after ~1h)
 * or the favicon of its URL. The page links `/logo/<id>?v=<version>` only for rows that really have a
 * logo (no logo -> no avatar, never an initials tile). A matching `v` is cached immutably at the CDN,
 * so the last good logo keeps being served; a changed logo gets a new URL on the next page refresh.
 * The source URL comes from the shared cached Notion read (no Notion call), falling back to a fresh
 * lookup of just that row if the cached URL has expired. Normalised to fit 256px WebP.
 */
const BOX = 256;

const ROW_ID = /^[0-9a-f]{32}$/;
const notFound = () => new Response("Not found", { status: 404, headers: { "cache-control": "public, max-age=0, s-maxage=60" } });

const image = (body: BodyInit, type: string, cacheControl: string) =>
  new Response(body, {
    headers: { "content-type": type, "cache-control": cacheControl, "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'" },
  });

export const GET = async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
  const id = (await params).id.replace(/-/g, "").toLowerCase();
  if (!ROW_ID.test(id)) return notFound();

  const raw = await cachedRaw();
  const v = new URL(request.url).searchParams.get("v");
  const cachedRow = raw ? [...raw.workExperiences, ...raw.projects].find((r) => r.id === id) : undefined;
  // The proxies' copy can be up to 45 min old: a row or logo it doesn't know yet (new row, changed
  // logo -> new `v`) is looked up fresh instead of 404ing.
  const row = cachedRow?.iconSource && (!v || v === cachedRow.logoVersion) ? cachedRow : undefined;

  let version = row?.logoVersion ?? null;
  let missing = false;
  try {
    const res = await fetchFromSources(
      [
        async () => row?.logoUrl,
        async () => {
          const fresh = await freshRowLogo(id).catch((error: { code?: string }) => {
            if (error?.code === "object_not_found" || error?.code === "validation_error") return null;
            throw error;
          });
          if (!fresh?.url) missing = true;
          version = fresh?.version ?? version;
          return fresh?.url;
        },
      ],
      (r) => r.ok && (r.headers.get("content-type") ?? "").toLowerCase().startsWith("image/"),
    );
    const type = (res.headers.get("content-type") ?? "").toLowerCase();
    const bytes = Buffer.from(await res.arrayBuffer());
    const cacheControl = fileCacheControl(request, version);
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
    if (missing) return notFound(); // not a resume row, or a row without a logo
    // Notion and the image host both unreachable and nothing cached at the edge: uncached 503, so the
    // next request retries (a previously served version stays cached at the CDN).
    console.error(`[logo] ${id}:`, error instanceof Error ? error.message : error);
    return new Response("Logo temporarily unavailable", { status: 503, headers: { "cache-control": NO_STORE, "retry-after": "60" } });
  }
};
