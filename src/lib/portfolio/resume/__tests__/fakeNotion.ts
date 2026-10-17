/**
 * Minimal fake of the Notion API (v2025-09-03 shapes) that mirrors the real
 * "Yasser Zaky - Resume" page layout, built from the committed connector snapshot.
 */
import type { NotionReader } from "../notionSource";
import type { RawResume } from "../schema";

type Node = { id: string; type: string; data: Record<string, unknown>; children?: Node[] };

let seq = 0;
const nid = () => `blk-${++seq}`;

export const rt = (text: string, opts: { href?: string; bold?: boolean } = {}) => ({
  type: "text",
  plain_text: text,
  href: opts.href ?? null,
  text: { content: text, link: opts.href ? { url: opts.href } : null },
  annotations: { bold: !!opts.bold, italic: false, strikethrough: false, underline: false, code: false, color: "default" },
});
const mentionDate = (start: string, end: string | null) => ({
  type: "mention",
  plain_text: start,
  href: null,
  mention: { type: "date", date: { start, end, time_zone: null } },
  annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false, color: "default" },
});

const block = (type: string, data: Record<string, unknown>, children?: Node[]): Node => ({ id: nid(), type, data, children });
const para = (...rich: unknown[]) => block("paragraph", { rich_text: rich });
const callout = (emoji: string | null, rich: unknown[], children?: Node[]) =>
  block("callout", { rich_text: rich, icon: emoji ? { type: "emoji", emoji } : { type: "external", external: { url: "https://x/icon.png" } } }, children);
const columns = (...cols: Node[][]) => block("column_list", {}, cols.map((c) => block("column", {}, c)));
const childDb = (id: string, title: string): Node => ({ id, type: "child_database", data: { title } });

const toApi = (n: Node) => ({
  object: "block",
  id: n.id,
  type: n.type,
  has_children: !!n.children?.length,
  [n.type]: n.data,
});

const title = (t: string) => ({ type: "title", title: [rt(t)] });
const text = (t: string) => ({ type: "rich_text", rich_text: t ? [rt(t)] : [] });
const multi = (xs: string[]) => ({ type: "multi_select", multi_select: xs.map((name) => ({ name, id: name, color: "default" })) });
const url = (u: string | null | undefined) => ({ type: "url", url: u ?? null });

const page = (id: string, properties: Record<string, unknown>) => ({ object: "page", id, properties });

export const DB = { work: "db-work", projects: "db-projects", languages: "db-languages", hobbies: "db-hobbies" };

export const buildFakeNotion = (snap: RawResume, opts: { omitLanguagesDb?: boolean } = {}) => {
  seq = 0;
  const p = snap.page;
  const tree: Node[] = [
    block("heading_2", { rich_text: [rt(p.heading)] }),
    para(rt(p.summary)),
    columns(
      [callout("📞", [rt("(+351) 000 000 000")]), callout(null, [rt(p.callouts.email)]), para()],
      [callout(null, [rt("Yasser Zaky", { href: p.callouts.linkedin ?? undefined })]), callout("📌", [rt(p.callouts.location.replace(/^📌\s*/u, ""))]), para()],
    ),
    callout("🤓", [rt("My Resume (pdf)")], [block("file", { type: "file", file: { url: "https://s3/expiring.pdf" } })]),
    callout("👨🏻‍💻", [rt("Projects Technical Details\n")], [{ id: nid(), type: "child_page", data: { title: "Projects Technical Details (List)" } }]),
    childDb(DB.work, "Work Experiences Gallery View"),
    childDb(DB.projects, "Projects Gallery View"),
    block("heading_2", { rich_text: [rt("Education")] }),
    block("divider", {}),
    ...p.education.map((e) =>
      // Real page: degree in the callout text, school as the first child paragraph.
      callout("🎓", [rt(e.degree, { bold: true })], [
        para(rt(e.school)),
        columns([para(mentionDate(e.start, e.end))], [para(rt(e.location))]),
        ...e.notes.map((n) => block("bulleted_list_item", { rich_text: [rt(n)] })),
      ]),
    ),
    block("heading_2", { rich_text: [rt("Technical Skills")] }),
    block("divider", {}),
    ...p.skills.map((s) => block("bulleted_list_item", { rich_text: [rt(s.replace(/\*\*/g, "").replace(/<br>/g, "\n"))] })),
    columns(opts.omitLanguagesDb ? [] : [childDb(DB.languages, "Languages")], [childDb(DB.hobbies, "Hobbies")]),
  ];

  const index = new Map<string, Node[]>();
  const walk = (parent: string, nodes: Node[]) => {
    index.set(parent, nodes);
    nodes.forEach((n) => n.children && walk(n.id, n.children));
  };
  walk(snap._meta.rootPageId, tree);

  const rows: Record<string, unknown[]> = {
    [DB.work]: snap.workExperiences.map((w) =>
      page(w.id, {
        Name: title(w.Name),
        "Job Title": text(w["Job Title"]),
        Location: multi(w.Location),
        "Start Date": { type: "date", date: { start: w["Start Date"].start, end: w["Start Date"].end ?? null, time_zone: null } },
        URL: url(w.URL),
        "Multi-select": multi(w["Multi-select"]),
      }),
    ),
    [DB.projects]: snap.projects.map((pr) =>
      page(pr.id, {
        Name: title(pr.Name),
        "Job Title": text(pr["Job Title"]),
        Description: text(pr.Description),
        URL: url(pr.URL),
        "Multi-select": multi(pr["Multi-select"]),
      }),
    ),
    [DB.languages]: snap.languages.map((l, i) => page(`lang-${i}`, { Skill: title(l.Skill), Level: text(l.Level) })),
    [DB.hobbies]: [],
  };

  const calls: string[] = [];
  const fake = {
    pages: { retrieve: async () => ({ object: "page", id: snap._meta.rootPageId, last_edited_time: snap._meta.pageLastEditedAt }) },
    blocks: {
      children: {
        list: async ({ block_id }: { block_id: string }) => {
          calls.push(`blocks:${block_id}`);
          return { object: "list", results: (index.get(block_id) ?? []).map(toApi), has_more: false, next_cursor: null };
        },
      },
    },
    databases: {
      retrieve: async ({ database_id }: { database_id: string }) => ({ object: "database", id: database_id, data_sources: [{ id: `ds:${database_id}`, name: database_id }] }),
    },
    dataSources: {
      query: async ({ data_source_id }: { data_source_id: string }) => {
        calls.push(`query:${data_source_id}`);
        return { object: "list", results: rows[data_source_id.replace(/^ds:/, "")] ?? [], has_more: false, next_cursor: null };
      },
    },
  };
  return { notion: fake as unknown as NotionReader, calls };
};
