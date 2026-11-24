import { describe, expect, it } from "vitest";

import { manifestFromRaw, readFilesFromNotion, type FileManifest } from "../fileManifest";
import { designImageRoute, figmaEmbedUrl, mapResume, parseSize } from "../mapResume";
import { fetchRawResumeFromNotion, type NotionReader } from "../notionSource";
import recordingJson from "./fixtures/notion-recording.json";
import { replayReader, type Recording } from "./recording";

/**
 * /design: the "Design …" H2 section + the "Design Samples" inline database, added on top of the real
 * recorded Resume page (so the rest of the page is proven unchanged).
 */
const PAGE_ID = "226cb2cdbd3d4145bf0fb3eacdfab63d";
const DB_BLOCK = "4226f5d1-e145-8165-b623-e8894e233bc4";
const DS_ID = "4226f5d1-e145-810d-8a5a-000b36f94209";
const renderedAt = new Date("2026-11-24T12:00:00Z");
const ISSUED = "20261124T120000Z";

const keyOf = (method: string, args: Record<string, unknown>) => `${method} ${JSON.stringify(args, Object.keys(args).sort())}`;
const rt = (text: string) => [{ type: "text", plain_text: text, href: null, text: { content: text, link: null }, annotations: {} }];
const block = (id: string, type: string, data: Record<string, unknown>) => ({ object: "block", id, type, has_children: false, [type]: data });
const signed = (name: string) =>
  `https://prod-files-secure.s3.us-west-2.amazonaws.com/ws/${name}?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=${ISSUED}&X-Amz-Expires=3600&X-Amz-Signature=abc`;
const files = (...names: string[]) => ({ type: "files", files: names.map((n) => ({ name: n, type: "file", file: { url: signed(n), expiry_time: "2026-11-24T13:00:00.000Z" } })) });

const row = (id: string, p: { name: string; product?: string; format?: string; size?: string; order?: number | null; published?: boolean; embed?: boolean; figma?: string | null; en?: string[]; ar?: string[]; created?: string }) => ({
  object: "page",
  id,
  created_time: p.created ?? "2026-11-24T10:00:00.000Z",
  icon: null,
  cover: null,
  properties: {
    Name: { type: "title", title: rt(p.name) },
    Product: { type: "select", select: p.product ? { name: p.product } : null },
    Format: { type: "select", select: p.format ? { name: p.format } : null },
    Size: { type: "rich_text", rich_text: rt(p.size ?? "") },
    Description: { type: "rich_text", rich_text: rt(`${p.name} (EN)`) },
    "Arabic Description": { type: "rich_text", rich_text: rt("وصف عربي") },
    "Figma URL": { type: "url", url: p.figma ?? null },
    Embed: { type: "checkbox", checkbox: p.embed ?? false },
    Published: { type: "checkbox", checkbox: p.published ?? true },
    Order: { type: "number", number: p.order ?? null },
    EN: files(...(p.en ?? [])),
    AR: files(...(p.ar ?? [])),
  },
});

const ROWS = [
  row("aaaaaaaa-0000-0000-0000-000000000001", {
    name: "talepod — Mini deck", product: "talepod", format: "Mini deck", size: "4 × 1920×1080", order: 2, embed: true,
    figma: "https://www.figma.com/design/acXJo4H3eIWuQIWlfJqqBk/Portfolio?node-id=8-52",
    en: ["d1.png", "d2.png", "d3.png", "d4.png"], ar: ["a1.png", "a2.png", "a3.png", "a4.png"],
  }),
  row("aaaaaaaa-0000-0000-0000-000000000002", { name: "talepod — Social post", product: "talepod", format: "Social post", size: "1080×1080", order: 1, en: ["s.png"], ar: ["s-ar.png"] }),
  row("aaaaaaaa-0000-0000-0000-000000000003", { name: "Draft", product: "aodit", published: false, en: ["x.png"] }),
  row("aaaaaaaa-0000-0000-0000-000000000004", { name: "No images yet", product: "aodit", order: 0 }),
  row("aaaaaaaa-0000-0000-0000-000000000005", { name: "aodit — Display banner", product: "aodit", format: "Display banner", size: "300x250", ar: ["b-ar.png"], embed: true, figma: "https://evil.example/design/x" }),
];

/** The recorded page + a design section and database appended at the end (as on the live page). */
const withDesign = (rows = ROWS): Recording => {
  const rec = structuredClone(recordingJson as Recording) as Record<string, any>;
  const rootKey = keyOf("blocks.children.list", { block_id: PAGE_ID, page_size: 100 });
  rec[rootKey].results.push(
    block("b0000000-0000-0000-0000-000000000001", "heading_2", { rich_text: rt("Design Portfolio") }),
    block("b0000000-0000-0000-0000-000000000002", "paragraph", { rich_text: rt("Bilingual campaign design for the MENA market.") }),
    block("b0000000-0000-0000-0000-000000000003", "paragraph", { rich_text: rt("تصاميم حملات ثنائية اللغة.") }),
    block(DB_BLOCK, "child_database", { title: "Design Samples" }),
  );
  rec[keyOf("databases.retrieve", { database_id: DB_BLOCK })] = { object: "database", id: DB_BLOCK, data_sources: [{ id: DS_ID, name: "Design Samples" }] };
  rec[keyOf("dataSources.query", { data_source_id: DS_ID, page_size: 100, sorts: [{ timestamp: "created_time", direction: "ascending" }] })] = {
    object: "list", results: rows, has_more: false, next_cursor: null,
  };
  return rec;
};

const read = (rec: Recording) => fetchRawResumeFromNotion(replayReader(rec), { pageId: PAGE_ID });

describe("/design from Notion", () => {
  it("reads the design section (EN + Arabic paragraph) and rows without touching the rest of the page", async () => {
    const [plain, raw] = await Promise.all([read(recordingJson as Recording), read(withDesign())]);
    expect(raw.page.design).toEqual({
      title: "Design Portfolio",
      intro: "Bilingual campaign design for the MENA market.",
      introAr: "تصاميم حملات ثنائية اللغة.",
    });
    expect(raw._meta.dataSources?.designs).toBe(DS_ID);
    expect(raw.designSamples).toHaveLength(5);
    // Everything else maps exactly as before (the skills section now ends at the new H2).
    const a = mapResume(plain, { renderedAt });
    const b = mapResume(raw, { renderedAt });
    expect({ ...b, design: undefined, meta: undefined }).toEqual({ ...a, design: undefined, meta: undefined });
    expect(a.design).toEqual({ section: null, samples: [] });
  });

  it("maps published rows with images, in Order, through the versioned image proxy", async () => {
    const { design } = mapResume(await read(withDesign()), { renderedAt });
    expect(design.samples.map((s) => s.name)).toEqual(["talepod — Social post", "talepod — Mini deck", "aodit — Display banner"]);

    const deck = design.samples[1]!;
    expect(deck).toMatchObject({ product: "talepod", format: "Mini deck", size: "4 × 1920×1080", descriptionAr: "وصف عربي" });
    expect(deck.en).toHaveLength(4);
    expect(deck.ar[3]).toMatchObject({ width: 1920, height: 1080, alt: "talepod — Mini deck, Arabic (RTL), 4 of 4" });
    expect(deck.en[0]!.src).toMatch(/^\/design-image\/aaaaaaaa000000000000000000000001\/en\/0\?v=[\w-]{12}$/);
    expect(deck.embedUrl).toBe("https://embed.figma.com/design/acXJo4H3eIWuQIWlfJqqBk/Portfolio?node-id=8-52&embed-host=share");
    // No signed URL ever reaches the page model.
    expect(JSON.stringify(design)).not.toMatch(/amazonaws|X-Amz/);

    const banner = design.samples[2]!;
    expect(banner.en).toEqual([]);
    expect(banner.ar[0]).toMatchObject({ width: 300, height: 250 });
    expect(banner.embedUrl).toBeNull(); // Embed ticked but not a figma.com link
  });

  it("puts every design image in the file manifest, and the light refresh re-reads them", async () => {
    const raw = await read(withDesign());
    const m = manifestFromRaw(raw);
    expect(m.sources?.designs).toBe(DS_ID);
    expect(Object.keys(m.designs ?? {}).sort()).toEqual(
      [
        ...[0, 1, 2, 3].flatMap((i) => [`aaaaaaaa000000000000000000000001:en:${i}`, `aaaaaaaa000000000000000000000001:ar:${i}`]),
        "aaaaaaaa000000000000000000000002:en:0",
        "aaaaaaaa000000000000000000000002:ar:0",
        "aaaaaaaa000000000000000000000003:en:0",
        "aaaaaaaa000000000000000000000005:ar:0",
      ].sort(),
    );
    // The page's version keys match the manifest's, so /design-image serves them immutably.
    const social = mapResume(raw, { renderedAt }).design.samples[0]!;
    expect(social.en[0]!.src).toBe(designImageRoute("aaaaaaaa000000000000000000000002", "en", 0, m.designs!["aaaaaaaa000000000000000000000002:en:0"]!.version));
    expect(m.refreshAt).toBeLessThanOrEqual(Date.UTC(2026, 10, 24, 13) - 5 * 60_000);

    const queried: string[] = [];
    const fake = {
      pages: { retrieve: async () => ({ object: "page", icon: null }) },
      blocks: { children: { list: async () => ({ results: [] }) }, retrieve: async () => null },
      databases: { retrieve: async () => ({}) },
      dataSources: {
        query: async ({ data_source_id }: { data_source_id: string }) => {
          queried.push(data_source_id);
          return { results: data_source_id === DS_ID ? [ROWS[1]] : [], has_more: false, next_cursor: null };
        },
      },
    } as unknown as NotionReader & { blocks: { retrieve: (a: { block_id: string }) => Promise<unknown> } };
    const prev = { ...m, sources: m.sources! } as FileManifest & { sources: NonNullable<FileManifest["sources"]> };
    const next = await readFilesFromNotion(fake, prev, async () => null, () => Date.UTC(2026, 10, 24, 12, 50));
    expect(queried).toContain(DS_ID);
    expect(Object.keys(next.designs ?? {}).sort()).toEqual(["aaaaaaaa000000000000000000000002:ar:0", "aaaaaaaa000000000000000000000002:en:0"]);
  });

  it("a page without a design section or database has an empty /design model", async () => {
    const { design } = mapResume(await read(recordingJson as Recording), { renderedAt });
    expect(design).toEqual({ section: null, samples: [] });
  });
});

describe("design helpers", () => {
  it("parses sizes", () => {
    expect(parseSize("1080×1080")).toEqual({ width: 1080, height: 1080 });
    expect(parseSize("4 × 1920×1080")).toEqual({ width: 1920, height: 1080 });
    expect(parseSize("728 x 90")).toEqual({ width: 728, height: 90 });
    expect(parseSize("A4")).toBeNull();
  });
  it("builds Figma embed URLs only for figma.com design links", () => {
    expect(figmaEmbedUrl("https://www.figma.com/file/KEY/Name?node-id=1-2")).toBe("https://embed.figma.com/design/KEY/Name?node-id=1-2&embed-host=share");
    expect(figmaEmbedUrl("https://figma.com.evil.example/design/KEY")).toBeNull();
    expect(figmaEmbedUrl("javascript:alert(1)")).toBeNull();
    expect(figmaEmbedUrl(null)).toBeNull();
  });
});
