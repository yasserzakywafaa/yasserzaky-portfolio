import type {
  BlockObjectResponse,
  Client,
  PageObjectResponse,
  RichTextItemResponse,
} from "@notionhq/client";

import { createHash } from "node:crypto";

import { rawResumeSchema, type RawResume, type ResumeFile } from "./schema";

type FileObj = { type?: string; file?: { url?: string }; external?: { url?: string } } | null | undefined;

/**
 * Short, stable version key for a Notion file or external image. Notion-hosted file URLs are signed and
 * change on every read, but their path (workspace/file id/name) only changes when the file is replaced,
 * so the key ignores the query string. Used as `?v=` on the image/PDF proxies for immutable CDN caching.
 */
export const fileVersion = (f: FileObj): string | null => {
  const url = f?.type === "file" ? f.file?.url : f?.type === "external" ? f.external?.url : undefined;
  if (!url) return null;
  let key = url;
  if (f?.type === "file") {
    try {
      const u = new URL(url);
      key = u.origin + u.pathname;
    } catch {
      /* keep the raw url */
    }
  }
  return versionOf(key);
};

/** The URL of a Notion file object (signed, expires ~1h) or external image. Server-side only. */
export const fileUrl = (f: FileObj): string | null =>
  (f?.type === "file" ? f.file?.url : f?.type === "external" ? f.external?.url : undefined) ?? null;

export const versionOf = (key: string) => createHash("sha256").update(key).digest("base64url").slice(0, 12);

/** Only the Notion endpoints we use; lets tests pass a fake client. */
export type NotionReader = {
  pages: Pick<Client["pages"], "retrieve">;
  blocks: { children: Pick<Client["blocks"]["children"], "list"> };
  databases: Pick<Client["databases"], "retrieve">;
  dataSources: Pick<Client["dataSources"], "query">;
};

export interface NotionSourceOptions {
  pageId: string;
  /** Optional overrides when auto-discovery by database title is not enough. */
  databaseIds?: { work?: string; projects?: string; languages?: string; designs?: string; agents?: string; tools?: string };
}

type Block = BlockObjectResponse & { children?: Block[] };
type Property = PageObjectResponse["properties"][string];

const plain = (rt: RichTextItemResponse[] | undefined) => (rt ?? []).map((t) => t.plain_text).join("").trim();

const blockText = (b: Block): string => {
  const data = (b as unknown as Record<string, { rich_text?: RichTextItemResponse[] }>)[b.type];
  return plain(data?.rich_text);
};

const blockRichText = (b: Block): RichTextItemResponse[] =>
  (b as unknown as Record<string, { rich_text?: RichTextItemResponse[] }>)[b.type]?.rich_text ?? [];

/**
 * Walk of all blocks under a parent (columns, callouts, toggles...), in document order. Skips child
 * pages/databases. Siblings' children are fetched in parallel, so
 * latency is the number of nesting levels, not the number of blocks.
 */
export const listChildren = async (notion: NotionReader, blockId: string, depth = 0): Promise<Block[]> => {
  const out: Block[] = [];
  let cursor: string | undefined;
  do {
    const res = await notion.blocks.children.list({ block_id: blockId, start_cursor: cursor, page_size: 100 });
    for (const r of res.results) if ("type" in r) out.push(r as Block);
    cursor = res.has_more ? (res.next_cursor ?? undefined) : undefined;
  } while (cursor);
  await Promise.all(
    out
      .filter((b) => b.has_children && depth < 4 && b.type !== "child_page" && b.type !== "child_database")
      .map(async (b) => {
        b.children = await listChildren(notion, b.id, depth + 1);
      }),
  );
  return out;
};

const flatten = (blocks: Block[]): Block[] => blocks.flatMap((b) => [b, ...flatten(b.children ?? [])]);

/** Property value as text, whatever its Notion type. */
export const propText = (p: Property | undefined): string => {
  if (!p) return "";
  switch (p.type) {
    case "title":
      return plain(p.title);
    case "rich_text":
      return plain(p.rich_text);
    case "url":
      return p.url ?? "";
    case "select":
      return p.select?.name ?? "";
    case "email":
      return p.email ?? "";
    case "number":
      return p.number === null ? "" : String(p.number);
    case "status":
      return p.status?.name ?? "";
    default:
      return "";
  }
};

const propList = (p: Property | undefined): string[] =>
  p?.type === "multi_select" ? p.multi_select.map((o) => o.name) : p ? [propText(p)].filter(Boolean) : [];

const propDate = (p: Property | undefined) =>
  p?.type === "date" && p.date ? { start: p.date.start, end: p.date.end } : null;

/** All rows of a data source (paged). */
export const queryDataSource = async (notion: NotionReader, dataSourceId: string): Promise<PageObjectResponse[]> => {
  const rows: PageObjectResponse[] = [];
  let cursor: string | undefined;
  do {
    const res = await notion.dataSources.query({
      data_source_id: dataSourceId,
      start_cursor: cursor,
      page_size: 100,
      sorts: [{ timestamp: "created_time", direction: "ascending" }],
    });
    for (const r of res.results) if (r.object === "page" && "properties" in r) rows.push(r as PageObjectResponse);
    cursor = res.has_more ? (res.next_cursor ?? undefined) : undefined;
  } while (cursor);
  return rows;
};

const queryAll = async (notion: NotionReader, databaseId: string): Promise<{ rows: PageObjectResponse[]; dataSourceId: string }> => {
  const db = await notion.databases.retrieve({ database_id: databaseId });
  const dataSourceId = "data_sources" in db ? db.data_sources[0]?.id : undefined;
  if (!dataSourceId) throw new Error(`Notion database ${databaseId} has no data source`);
  return { rows: await queryDataSource(notion, dataSourceId), dataSourceId };
};

const propCheckbox = (p: Property | undefined): boolean | null => (p?.type === "checkbox" ? p.checkbox : null);
const propNumber = (p: Property | undefined): number | null => (p?.type === "number" ? p.number : null);

/** Files of a `Files & media` property, in order: name, version key and (signed, server-only) URL. */
export const propFiles = (p: Property | undefined): { name: string; version: string | null; url: string | null }[] =>
  p?.type === "files"
    ? p.files
        .map((f) => ({ name: f.name ?? "", version: fileVersion(f as FileObj), url: fileUrl(f as FileObj) }))
        .filter((f) => f.url)
    : [];

/** Arabic script (base + presentation forms): tells the Arabic intro paragraph from the English one. */
export const ARABIC = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;

/** Row of the "Design Samples" database -> raw shape (validated by rawDesignSampleSchema). */
export const designRow = (r: PageObjectResponse) => ({
  id: r.id.replace(/-/g, ""),
  Name: propText(Object.values(r.properties).find((p) => p.type === "title")),
  Product: propText(r.properties["Product"]),
  Format: propText(r.properties["Format"]),
  Size: propText(r.properties["Size"]),
  Description: propText(r.properties["Description"]),
  "Arabic Description": propText(r.properties["Arabic Description"]),
  "Figma URL": propText(r.properties["Figma URL"]) || null,
  embed: propCheckbox(r.properties["Embed"]) ?? false,
  published: propCheckbox(r.properties["Published"]),
  order: propNumber(r.properties["Order"]),
  createdAt: r.created_time,
  en: propFiles(r.properties["EN"]),
  ar: propFiles(r.properties["AR"]),
});

/** Row of the agents / automations database -> raw shape (validated by rawAgentSchema). */
export const agentRow = (r: PageObjectResponse) => ({
  id: r.id.replace(/-/g, ""),
  Name: propText(Object.values(r.properties).find((p) => p.type === "title")),
  Type: propText(r.properties["Type"]),
  Description: propText(r.properties["Description"]),
  Schedule: propText(r.properties["Schedule"]),
  Outcome: propText(r.properties["Outcome"]),
  URL: propText(r.properties["URL"]) || null,
  Tools: propList(r.properties["Tools"] ?? r.properties["Multi-select"]),
  published: propCheckbox(r.properties["Published"]),
  order: propNumber(r.properties["Order"]),
  createdAt: r.created_time,
});

/** Row of the "AI Tools" database -> raw shape (validated by rawToolSchema). Icon rules match project logos. */
export const toolRow = (r: PageObjectResponse) => ({
  id: r.id.replace(/-/g, ""),
  Name: propText(Object.values(r.properties).find((p) => p.type === "title")),
  URL: propText(r.properties["URL"]) || null,
  iconSource: rowLogoSource(r),
  logoVersion: rowLogoVersion(r),
  logoUrl: rowLogoUrl(r),
});

const firstDateMention = (blocks: Block[]) => {
  for (const b of flatten(blocks)) {
    for (const t of blockRichText(b)) {
      if (t.type === "mention" && t.mention.type === "date") return { start: t.mention.date.start, end: t.mention.date.end };
    }
  }
  return null;
};

const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/;

const emojiOf = (b: Block) => (b.type === "callout" && b.callout.icon?.type === "emoji" ? b.callout.icon.emoji : "");

/**
 * Callout conventions on the root page (icon -> field). Unknown callouts (e.g. 📞 phone) are ignored,
 * so the phone number is never read into the site.
 */
const CALLOUT_FIELDS: Record<string, "location" | "status" | "focus" | "contact"> = {
  "📌": "location",
  "📍": "location",
  "🟢": "status",
  "🏷️": "focus",
  "🏷": "focus",
  "💬": "contact",
};


const fileBlockInfo = (b: Block) => {
  if (b.type !== "file" && b.type !== "pdf") return null;
  const data = (b as unknown as Record<string, { caption?: RichTextItemResponse[]; name?: string; type: string; file?: { url: string }; external?: { url: string } }>)[b.type]!;
  const url = data.type === "file" ? data.file?.url : data.external?.url;
  const fileName = data.name || (url ? decodeURIComponent(new URL(url).pathname.split("/").pop() ?? "") : "");
  return { caption: plain(data.caption), fileName, version: fileVersion(data), url: fileUrl(data) };
};

const cleanLabel = (s: string) => s.replace(/\.pdf$/i, "").replace(/\s*\((pdf)\)\s*/i, " ").replace(/^\P{L}+/u, "").trim();

/** PDF file blocks on the page, in order. Label: caption, else the wrapping callout text (single file), else file name. */
export const findResumeFiles = (top: Block[]): ResumeFile[] => {
  const out: ResumeFile[] = [];
  const visit = (blocks: Block[], parent: Block | null) => {
    for (const b of blocks) {
      const info = fileBlockInfo(b);
      if (info && /\.pdf$/i.test(info.fileName)) {
        const siblings = (parent?.children ?? []).filter((x) => fileBlockInfo(x));
        const parentText = parent?.type === "callout" && siblings.length === 1 ? blockText(parent) : "";
        out.push({ blockId: b.id, fileName: info.fileName, label: cleanLabel(info.caption || parentText || info.fileName), version: info.version, url: info.url });
      }
      if (b.children && b.type !== "child_database") visit(b.children, b);
    }
  };
  visit(top, null);
  return out;
};

const bulletsOf = (blocks: Block[]) =>
  flatten(blocks)
    .filter((b) => b.type === "bulleted_list_item" || b.type === "numbered_list_item")
    .map(blockText)
    .filter(Boolean);

/**
 * Reads the Resume page with the official Notion API and returns the raw shape validated by zod.
 * Throws on API errors or an invalid page; missing optional content just comes back empty.
 */
/** Image-backed page icon or cover (emoji icons don't count), else the row URL's favicon -> logo source. */
const isImage = (f: unknown) => {
  const t = (f as { type?: string } | null | undefined)?.type;
  return t === "file" || t === "external";
};
export const rowLogoSource = (r: PageObjectResponse): "icon" | "cover" | "favicon" | null => {
  if (isImage(r.icon)) return "icon";
  if (isImage(r.cover)) return "cover";
  return propText(r.properties["URL"]) ? "favicon" : null;
};

/** Version key of a row's logo (icon/cover file). Favicon rows get theirs once the favicon is resolved. */
export const rowLogoVersion = (r: PageObjectResponse): string | null => {
  switch (rowLogoSource(r)) {
    case "icon":
      return fileVersion(r.icon as FileObj);
    case "cover":
      return fileVersion(r.cover as FileObj);
    default:
      return null;
  }
};

/** Source URL of a row's icon/cover logo (signed; server-side only, never rendered). */
export const rowLogoUrl = (r: PageObjectResponse): string | null => {
  switch (rowLogoSource(r)) {
    case "icon":
      return fileUrl(r.icon as FileObj);
    case "cover":
      return fileUrl(r.cover as FileObj);
    default:
      return null;
  }
};

export const fetchRawResumeFromNotion = async (
  notion: NotionReader,
  { pageId, databaseIds = {} }: NotionSourceOptions,
): Promise<RawResume> => {
  const [page, top] = await Promise.all([notion.pages.retrieve({ page_id: pageId }), listChildren(notion, pageId)]);
  if (!("properties" in page)) throw new Error(`Notion page ${pageId} is not accessible`);
  const titleProp = Object.values(page.properties).find((p) => p.type === "title");
  const title = propText(titleProp);
  const hasAvatar = page.icon?.type === "file" || page.icon?.type === "external";
  const avatarVersion = hasAvatar ? fileVersion(page.icon as FileObj) : null;
  const avatarUrl = hasAvatar ? fileUrl(page.icon as FileObj) : null;

  const all = flatten(top);

  // --- Header: first H2 + first paragraph after it
  const headingIdx = top.findIndex((b) => b.type === "heading_2");
  const heading = headingIdx >= 0 ? blockText(top[headingIdx]!) : "";
  const summaryBlock = headingIdx >= 0 ? top.slice(headingIdx + 1).find((b) => b.type === "paragraph" && blockText(b)) : undefined;
  const summary = summaryBlock ? blockText(summaryBlock) : "";

  // --- Sections by H2 title: everything between this H2 and the next H2
  const section = (re: RegExp) => {
    const start = top.findIndex((b) => b.type === "heading_2" && re.test(blockText(b)));
    if (start < 0) return [] as Block[];
    const rest = top.slice(start + 1);
    const end = rest.findIndex((b) => b.type === "heading_2");
    return end < 0 ? rest : rest.slice(0, end);
  };
  const educationBlocks = section(/education/i);
  const skillsBlocks = section(/skill/i);
  const eduIds = new Set(flatten(educationBlocks).map((b) => b.id));
  const outside = all.filter((b) => !eduIds.has(b.id));

  // --- Contact & profile callouts
  const callouts = { email: null as string | null, linkedin: null as string | null, github: null as string | null, website: null as string | null, location: "", status: "", focus: "", contact: "" };
  for (const c of outside.filter((b) => b.type === "callout")) {
    const text = blockText(c);
    const field = CALLOUT_FIELDS[emojiOf(c)];
    if (field) {
      if (!callouts[field]) callouts[field] = text;
    } else if (!callouts.email && EMAIL.test(text)) {
      callouts.email = text.match(EMAIL)![0];
    }
  }
  // Links anywhere on the page (outside Education): LinkedIn, GitHub, and a 🌐 callout for a website
  for (const b of outside) {
    for (const t of blockRichText(b)) {
      if (!t.href) continue;
      if (!callouts.linkedin && /linkedin\.com\/in\//i.test(t.href)) callouts.linkedin = t.href;
      else if (!callouts.github && /github\.com\//i.test(t.href)) callouts.github = t.href;
      else if (!callouts.website && emojiOf(b) === "🌐") callouts.website = t.href;
    }
  }

  // --- Education callouts: callout text = degree; school = 2nd line or first child paragraph;
  //     children hold a date mention, a 📍 location and bullet notes
  const education = educationBlocks
    .filter((b) => b.type === "callout")
    .map((c) => {
      const [degree = "", inlineSchool = ""] = blockText(c).split("\n").map((x) => x.trim()).filter(Boolean);
      const kids = flatten(c.children ?? []);
      const childSchool = (c.children ?? []).find((b) => b.type === "paragraph" && blockText(b) && !/^📍/u.test(blockText(b)));
      const date = firstDateMention(c.children ?? []);
      return {
        degree,
        school: inlineSchool || (childSchool ? blockText(childSchool) : ""),
        period: date ? { start: date.start, end: date.end } : null,
        location: kids.map(blockText).find((t) => /^📍/u.test(t)) ?? "",
        notes: bulletsOf(c.children ?? []),
      };
    })
    .filter((e) => e.degree);

  const skills = skillsBlocks.filter((b) => b.type === "bulleted_list_item").map(blockText).filter(Boolean);

  // --- Design section (/design page): H2 containing "design", its first English and first Arabic paragraph
  const designHeading = top.find((b) => b.type === "heading_2" && /design/i.test(blockText(b)));
  const designParagraphs = section(/design/i).filter((b) => b.type === "paragraph").map(blockText).filter(Boolean);
  const design = designHeading
    ? {
        title: blockText(designHeading),
        intro: designParagraphs.find((t) => !ARABIC.test(t)) ?? "",
        introAr: designParagraphs.find((t) => ARABIC.test(t)) ?? "",
      }
    : null;

  // --- Inline databases, discovered by title (env overrides win). A missing one is just an empty section.
  const dbs = all
    .filter((b) => b.type === "child_database")
    .map((b) => ({ id: b.id, title: b.type === "child_database" ? b.child_database.title : "" }));
  const findDb = (re: RegExp, override?: string) => override || dbs.find((d) => re.test(d.title))?.id;
  const workDb = findDb(/work|experience/i, databaseIds.work);
  const projectsDb = findDb(/project/i, databaseIds.projects);
  const languagesDb = findDb(/language/i, databaseIds.languages);
  const designsDb = findDb(/design/i, databaseIds.designs);
  const agentsDb = findDb(/agent/i, databaseIds.agents);
  const toolsDb = findDb(/tool/i, databaseIds.tools);

  const rowsOf = (dbId: string | undefined) => (dbId ? queryAll(notion, dbId) : Promise.resolve({ rows: [] as PageObjectResponse[], dataSourceId: null }));
  const [workQ, projectQ, languageQ, designQ, agentQ, toolQ] = await Promise.all([
    rowsOf(workDb),
    rowsOf(projectsDb),
    rowsOf(languagesDb),
    rowsOf(designsDb),
    rowsOf(agentsDb),
    rowsOf(toolsDb),
  ]);
  const [workRows, projectRows, languageRows] = [workQ.rows, projectQ.rows, languageQ.rows];
  // --- Agents section: H2 containing "agent" (title + first paragraph under it), else the database title
  const agentsHeading = top.find((b) => b.type === "heading_2" && /agent/i.test(blockText(b)));
  const agentsDbTitle = dbs.find((d) => d.id === agentsDb)?.title ?? "";
  const agentsTitle = agentsHeading ? blockText(agentsHeading) : agentsDbTitle;
  const agentsIntro = section(/agent/i).find((b) => b.type === "paragraph" && blockText(b));
  const agentsSection = agentsTitle ? { title: agentsTitle, intro: agentsIntro ? blockText(agentsIntro) : "" } : null;

  const id = (r: PageObjectResponse) => r.id.replace(/-/g, "");
  const titled = (r: PageObjectResponse) => propText(Object.values(r.properties).find((p) => p.type === "title")).length > 0;

  // Work highlights live in each row's page body as bullet points
  const work = await Promise.all(
    workRows.filter(titled).map(async (r) => ({
      id: id(r),
      Name: propText(r.properties["Name"]),
      "Job Title": propText(r.properties["Job Title"]),
      Location: propList(r.properties["Location"]),
      "Start Date": propDate(r.properties["Start Date"]),
      URL: propText(r.properties["URL"]) || null,
      "Multi-select": propList(r.properties["Multi-select"] ?? r.properties["Tech"]),
      highlights: bulletsOf(await listChildren(notion, r.id, 2)),
      iconSource: rowLogoSource(r),
      logoVersion: rowLogoVersion(r),
      logoUrl: rowLogoUrl(r),
    })),
  );

  const raw = {
    _meta: {
      rootPageId: pageId,
      pageLastEditedAt: page.last_edited_time,
      fetchedAt: new Date().toISOString(),
      // Lets the file proxies refresh signed URLs with ~5 calls instead of a full read (fileManifest.ts).
      dataSources: { work: workQ.dataSourceId, projects: projectQ.dataSourceId, designs: designQ.dataSourceId, tools: toolQ.dataSourceId },
    },
    page: { title, hasAvatar, avatarVersion, avatarUrl, heading, summary, callouts, education, skills, design, agents: agentsSection },
    workExperiences: work,
    designSamples: designQ.rows.filter(titled).map(designRow),
    agents: agentQ.rows.filter(titled).map(agentRow),
    tools: toolQ.rows.filter(titled).map(toolRow),
    projects: projectRows.filter(titled).map((r) => ({
      id: id(r),
      Name: propText(r.properties["Name"]),
      "Job Title": propText(r.properties["Job Title"]),
      Description: propText(r.properties["Description"]),
      URL: propText(r.properties["URL"]) || null,
      "Multi-select": propList(r.properties["Multi-select"] ?? r.properties["Tech"]),
      featured: propCheckbox(r.properties["Featured"]),
      order: propNumber(r.properties["Order"]),
      createdAt: r.created_time,
      iconSource: rowLogoSource(r),
      logoVersion: rowLogoVersion(r),
      logoUrl: rowLogoUrl(r),
    })),
    languages: languageRows.filter(titled).map((r) => ({
      Skill: propText(r.properties["Skill"] ?? r.properties["Name"]),
      Level: propText(r.properties["Level"]),
      Proficiency: propText(r.properties["Proficiency"]),
    })),
    resumeFiles: findResumeFiles(top),
  };

  return rawResumeSchema.parse(raw);
};
