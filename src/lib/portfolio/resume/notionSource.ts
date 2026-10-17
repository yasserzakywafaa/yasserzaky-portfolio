import type {
  BlockObjectResponse,
  Client,
  PageObjectResponse,
  RichTextItemResponse,
} from "@notionhq/client";

import { rawResumeSchema, type RawResume } from "./schema";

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
  databaseIds?: { work?: string; projects?: string; languages?: string };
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

/** Depth-first walk of all blocks under a parent (columns, callouts, toggles...). Skips child pages/databases. */
const listChildren = async (notion: NotionReader, blockId: string, depth = 0): Promise<Block[]> => {
  const out: Block[] = [];
  let cursor: string | undefined;
  do {
    const res = await notion.blocks.children.list({ block_id: blockId, start_cursor: cursor, page_size: 100 });
    for (const r of res.results) {
      if (!("type" in r)) continue;
      const b = r as Block;
      if (b.has_children && depth < 4 && b.type !== "child_page" && b.type !== "child_database") {
        b.children = await listChildren(notion, b.id, depth + 1);
      }
      out.push(b);
    }
    cursor = res.has_more ? (res.next_cursor ?? undefined) : undefined;
  } while (cursor);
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
    default:
      return "";
  }
};

const propList = (p: Property | undefined): string[] =>
  p?.type === "multi_select" ? p.multi_select.map((o) => o.name) : p ? [propText(p)].filter(Boolean) : [];

const propDate = (p: Property | undefined) =>
  p?.type === "date" && p.date ? { start: p.date.start, end: p.date.end } : null;

const queryAll = async (notion: NotionReader, databaseId: string): Promise<PageObjectResponse[]> => {
  const db = await notion.databases.retrieve({ database_id: databaseId });
  const dataSourceId = "data_sources" in db ? db.data_sources[0]?.id : undefined;
  if (!dataSourceId) throw new Error(`Notion database ${databaseId} has no data source`);
  const rows: PageObjectResponse[] = [];
  let cursor: string | undefined;
  do {
    const res = await notion.dataSources.query({ data_source_id: dataSourceId, start_cursor: cursor, page_size: 100 });
    for (const r of res.results) if (r.object === "page" && "properties" in r) rows.push(r as PageObjectResponse);
    cursor = res.has_more ? (res.next_cursor ?? undefined) : undefined;
  } while (cursor);
  return rows;
};

const firstDateMention = (blocks: Block[]) => {
  for (const b of flatten(blocks)) {
    for (const t of blockRichText(b)) {
      if (t.type === "mention" && t.mention.type === "date") return { start: t.mention.date.start, end: t.mention.date.end };
    }
  }
  return null;
};

const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/;

/**
 * Reads the "Yasser Zaky - Resume" page with the official Notion API and returns the same
 * raw shape as the committed snapshot. Throws on any API or validation problem; the caller falls back.
 */
export const fetchRawResumeFromNotion = async (
  notion: NotionReader,
  { pageId, databaseIds = {} }: NotionSourceOptions,
): Promise<RawResume> => {
  const page = await notion.pages.retrieve({ page_id: pageId });
  const pageLastEditedAt = "last_edited_time" in page ? page.last_edited_time : new Date().toISOString();

  const top = await listChildren(notion, pageId);
  const all = flatten(top);

  // --- Header: first H2 + first paragraph after it
  const headingIdx = top.findIndex((b) => b.type === "heading_2");
  const heading = headingIdx >= 0 ? blockText(top[headingIdx]!) : "";
  const summaryBlock = top.slice(headingIdx + 1).find((b) => b.type === "paragraph" && blockText(b));
  const summary = summaryBlock ? blockText(summaryBlock) : "";

  // --- Sections by H2 title: everything between this H2 and the next H2
  const section = (title: RegExp) => {
    const start = top.findIndex((b) => b.type === "heading_2" && title.test(blockText(b)));
    if (start < 0) return [] as Block[];
    const rest = top.slice(start + 1);
    const end = rest.findIndex((b) => b.type === "heading_2");
    return end < 0 ? rest : rest.slice(0, end);
  };
  const educationBlocks = section(/education/i);
  const skillsBlocks = section(/skill/i);

  // --- Contact callouts (outside the Education section)
  const eduIds = new Set(flatten(educationBlocks).map((b) => b.id));
  const callouts = all.filter((b) => b.type === "callout" && !eduIds.has(b.id));
  let email = "";
  let linkedin: string | null = null;
  let location = "";
  for (const c of callouts) {
    const text = blockText(c);
    const icon = c.type === "callout" && c.callout.icon?.type === "emoji" ? c.callout.icon.emoji : "";
    const href = blockRichText(c).find((t) => t.href)?.href ?? null;
    if (!email && EMAIL.test(text)) email = text.match(EMAIL)![0];
    else if (!linkedin && href && /linkedin\.com/i.test(href)) linkedin = href;
    else if (!location && (icon === "📌" || icon === "📍")) location = `${icon} ${text}`;
  }

  // --- Education callouts: line 1 degree, line 2 school; children hold date mention, 📍 location, bullet notes
  const education = educationBlocks
    .filter((b) => b.type === "callout")
    .map((c) => {
      // Degree is the callout text; school is either its second line or the first child paragraph.
      const [degree = "", inlineSchool = ""] = blockText(c).split("\n").map((s) => s.trim()).filter(Boolean);
      const kids = flatten(c.children ?? []);
      const childSchool = (c.children ?? []).find((b) => b.type === "paragraph" && blockText(b) && !/^📍/u.test(blockText(b)));
      const school = inlineSchool || (childSchool ? blockText(childSchool) : "");
      const date = firstDateMention(c.children ?? []);
      const loc = kids.map(blockText).find((t) => /^📍/u.test(t)) ?? "";
      const notes = kids.filter((b) => b.type === "bulleted_list_item").map(blockText).filter(Boolean);
      return { degree, school, start: date?.start ?? "", end: date?.end ?? null, location: loc, notes };
    });

  const skills = skillsBlocks.filter((b) => b.type === "bulleted_list_item").map(blockText).filter(Boolean);

  // --- Inline databases, discovered by title (env overrides win)
  const dbs = all
    .filter((b): b is Block & { type: "child_database" } => b.type === "child_database")
    .map((b) => ({ id: b.id, title: b.type === "child_database" ? b.child_database.title : "" }));
  const findDb = (re: RegExp, override?: string) => override || dbs.find((d) => re.test(d.title))?.id;
  const workDb = findDb(/work/i, databaseIds.work);
  const projectsDb = findDb(/project/i, databaseIds.projects);
  const languagesDb = findDb(/language/i, databaseIds.languages);
  if (!workDb || !projectsDb || !languagesDb) {
    throw new Error(`Notion databases not found (work=${workDb}, projects=${projectsDb}, languages=${languagesDb}; saw: ${dbs.map((d) => d.title).join(", ")})`);
  }

  const [workRows, projectRows, languageRows] = await Promise.all([
    queryAll(notion, workDb),
    queryAll(notion, projectsDb),
    queryAll(notion, languagesDb),
  ]);
  const id = (r: PageObjectResponse) => r.id.replace(/-/g, "");

  const raw = {
    _meta: {
      source: "notion-api",
      rootPageId: pageId,
      pageLastEditedAt,
      snapshotAt: new Date().toISOString(),
    },
    page: {
      heading,
      summary,
      callouts: { email, linkedin, location },
      education,
      skills,
    },
    workExperiences: workRows.map((r) => ({
      id: id(r),
      Name: propText(r.properties["Name"]),
      "Job Title": propText(r.properties["Job Title"]),
      Location: propList(r.properties["Location"]),
      "Start Date": propDate(r.properties["Start Date"]) ?? { start: "", end: null },
      URL: propText(r.properties["URL"]) || null,
      "Multi-select": propList(r.properties["Multi-select"] ?? r.properties["Tech"]),
    })),
    projects: projectRows.map((r) => ({
      id: id(r),
      Name: propText(r.properties["Name"]),
      "Job Title": propText(r.properties["Job Title"]),
      Description: propText(r.properties["Description"]),
      URL: propText(r.properties["URL"]) || null,
      "Multi-select": propList(r.properties["Multi-select"] ?? r.properties["Tech"]),
    })),
    languages: languageRows.map((r) => ({
      Skill: propText(r.properties["Skill"] ?? r.properties["Name"]),
      Level: propText(r.properties["Level"]),
    })),
  };

  return rawResumeSchema.parse(raw);
};
