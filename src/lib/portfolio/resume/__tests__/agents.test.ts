import { describe, expect, it } from "vitest";

import { manifestFromRaw } from "../fileManifest";
import { logoRoute, mapResume } from "../mapResume";
import { fetchRawResumeFromNotion } from "../notionSource";
import recordingJson from "./fixtures/notion-recording.json";
import { replayReader, type Recording } from "./recording";

/**
 * "AI agents & automation" section: an optional H2 (+ intro paragraph) and an inline database of
 * agents/workflows, appended to the real recorded Resume page (so the rest of the page is proven unchanged).
 * Row data below is made-up test data, not site content.
 */
const PAGE_ID = "226cb2cdbd3d4145bf0fb3eacdfab63d";
const DB_BLOCK = "5226f5d1-e145-8165-b623-e8894e233bc4";
const DS_ID = "5226f5d1-e145-810d-8a5a-000b36f94209";
const TOOLS_BLOCK = "6226f5d1-e145-8165-b623-e8894e233bc4";
const TOOLS_DS = "6226f5d1-e145-810d-8a5a-000b36f94209";
const renderedAt = new Date("2026-11-24T12:00:00Z");

const keyOf = (method: string, args: Record<string, unknown>) => `${method} ${JSON.stringify(args, Object.keys(args).sort())}`;
const rt = (text: string) => [{ type: "text", plain_text: text, href: null, text: { content: text, link: null }, annotations: {} }];
const block = (id: string, type: string, data: Record<string, unknown>) => ({ object: "block", id, type, has_children: false, [type]: data });

const row = (
  id: string,
  p: { name: string; type?: string; description?: string; schedule?: string; outcome?: string; url?: string | null; tools?: string[]; order?: number | null; published?: boolean | null; created?: string },
) => ({
  object: "page",
  id,
  created_time: p.created ?? "2026-11-24T10:00:00.000Z",
  icon: null,
  cover: null,
  properties: {
    Name: { type: "title", title: rt(p.name) },
    Type: { type: "select", select: p.type ? { name: p.type } : null },
    Description: { type: "rich_text", rich_text: rt(p.description ?? "") },
    Schedule: { type: "rich_text", rich_text: rt(p.schedule ?? "") },
    Outcome: { type: "rich_text", rich_text: rt(p.outcome ?? "") },
    URL: { type: "url", url: p.url ?? null },
    Tools: { type: "multi_select", multi_select: (p.tools ?? []).map((name) => ({ name })) },
    ...(p.published === null ? {} : { Published: { type: "checkbox", checkbox: p.published ?? true } }),
    Order: { type: "number", number: p.order ?? null },
  },
});

const ROWS = [
  row("cccccccc-0000-0000-0000-000000000001", {
    name: "Nightly digest agent", type: "Scheduled agent", description: "Collects updates and writes a digest.", schedule: "Daily 07:00",
    outcome: "A digest page in Notion every morning.", url: "example.com/digest", tools: ["OpenAI Agents SDK", "Notion", "NextJS"], order: 2,
  }),
  row("cccccccc-0000-0000-0000-000000000002", { name: "🤖 Triage agent", type: "Workflow", description: "Sorts incoming items.", tools: ["Claude"], order: 1 }),
  row("cccccccc-0000-0000-0000-000000000003", { name: "Unpublished experiment", published: false, order: 0 }),
  row("cccccccc-0000-0000-0000-000000000004", { name: "Undated, no order", created: "2026-11-25T10:00:00.000Z" }),
];

const SIGNED = "https://prod-files-secure.s3.us-west-2.amazonaws.com/ws/claude.png?X-Amz-Date=20261124T120000Z&X-Amz-Expires=3600&X-Amz-Signature=abc";
const toolRow = (id: string, name: string, p: { url?: string | null; icon?: boolean } = {}) => ({
  object: "page",
  id,
  created_time: "2026-11-24T10:00:00.000Z",
  icon: p.icon ? { type: "file", file: { url: SIGNED, expiry_time: "2026-11-24T13:00:00.000Z" } } : null,
  cover: null,
  properties: { Name: { type: "title", title: rt(name) }, URL: { type: "url", url: p.url ?? null } },
});
const TOOLS = [
  toolRow("eeeeeeee-0000-0000-0000-000000000001", "Claude", { icon: true, url: "claude.ai" }),
  toolRow("eeeeeeee-0000-0000-0000-000000000002", "OpenAI Agents SDK", { url: "https://openai.com" }),
  toolRow("eeeeeeee-0000-0000-0000-000000000003", "next.js"),
  toolRow("eeeeeeee-0000-0000-0000-000000000004", "Unused tool", { url: "https://example.org" }),
];

/** The recorded page + an agents section and database (and optionally an AI Tools database) appended at the end. */
const withAgents = (opts: { heading?: boolean; rows?: ReturnType<typeof row>[]; dbTitle?: string; tools?: ReturnType<typeof toolRow>[] | null } = {}): Recording => {
  const { heading = true, rows = ROWS, dbTitle = "Agent Projects", tools = null } = opts;
  const rec = structuredClone(recordingJson as Recording) as Record<string, any>;
  const rootKey = keyOf("blocks.children.list", { block_id: PAGE_ID, page_size: 100 });
  if (heading) {
    rec[rootKey].results.push(
      block("d0000000-0000-0000-0000-000000000001", "heading_2", { rich_text: rt("AI Agents & Automation") }),
      block("d0000000-0000-0000-0000-000000000002", "paragraph", { rich_text: rt("Agents I build and run.") }),
    );
  }
  rec[rootKey].results.push(block(DB_BLOCK, "child_database", { title: dbTitle }));
  rec[keyOf("databases.retrieve", { database_id: DB_BLOCK })] = { object: "database", id: DB_BLOCK, data_sources: [{ id: DS_ID, name: dbTitle }] };
  rec[keyOf("dataSources.query", { data_source_id: DS_ID, page_size: 100, sorts: [{ timestamp: "created_time", direction: "ascending" }] })] = {
    object: "list", results: rows, has_more: false, next_cursor: null,
  };
  if (tools) {
    rec[rootKey].results.push(block(TOOLS_BLOCK, "child_database", { title: "AI Tools" }));
    rec[keyOf("databases.retrieve", { database_id: TOOLS_BLOCK })] = { object: "database", id: TOOLS_BLOCK, data_sources: [{ id: TOOLS_DS, name: "AI Tools" }] };
    rec[keyOf("dataSources.query", { data_source_id: TOOLS_DS, page_size: 100, sorts: [{ timestamp: "created_time", direction: "ascending" }] })] = {
      object: "list", results: tools, has_more: false, next_cursor: null,
    };
  }
  return rec;
};

const read = (rec: Recording) => fetchRawResumeFromNotion(replayReader(rec), { pageId: PAGE_ID });

describe("agents section from Notion", () => {
  it("reads the heading, intro and rows without touching the rest of the page", async () => {
    const [plain, raw] = await Promise.all([read(recordingJson as Recording), read(withAgents())]);
    expect(raw.page.agents).toEqual({ title: "AI Agents & Automation", intro: "Agents I build and run." });
    expect(raw.agents).toHaveLength(4);
    const a = mapResume(plain, { renderedAt });
    const b = mapResume(raw, { renderedAt });
    expect({ ...b, agents: undefined, meta: undefined }).toEqual({ ...a, agents: undefined, meta: undefined });
    expect(a.agents).toEqual({ section: null, items: [] });
  });

  it("maps published rows in Order (then creation time) and cleans values", async () => {
    const { agents } = mapResume(await read(withAgents()), { renderedAt });
    expect(agents.section).toEqual({ title: "AI Agents & Automation", intro: "Agents I build and run." });
    expect(agents.items.map((i) => i.name)).toEqual(["Triage agent", "Nightly digest agent", "Undated, no order"]);
    expect(agents.items[1]).toEqual({
      id: "cccccccc000000000000000000000001",
      name: "Nightly digest agent",
      type: "Scheduled agent",
      description: "Collects updates and writes a digest.",
      schedule: "Daily 07:00",
      outcome: "A digest page in Notion every morning.",
      url: "https://example.com/digest",
      tools: [
        { name: "OpenAI Agents SDK", icon: null, url: null },
        { name: "Notion", icon: null, url: null },
        { name: "Next.js", icon: null, url: null },
      ],
    });
    expect(agents.items[2]).toMatchObject({ type: "", schedule: "", url: null, tools: [] });
  });

  it("gives tools the icon and link of the AI Tools row with the same name (case- and alias-insensitive)", async () => {
    const raw = await read(withAgents({ tools: TOOLS }));
    expect(raw.tools.map((t) => t.Name)).toEqual(["Claude", "OpenAI Agents SDK", "next.js", "Unused tool"]);
    expect(raw._meta.dataSources?.tools).toBe(TOOLS_DS);
    const { agents } = mapResume(raw, { renderedAt });
    const digest = agents.items.find((i) => i.name === "Nightly digest agent")!;
    expect(digest.tools).toEqual([
      // favicon row: no resolved favicon in this raw read yet -> logo route without version
      { name: "OpenAI Agents SDK", icon: { src: logoRoute("eeeeeeee000000000000000000000002"), alt: "OpenAI Agents SDK logo" }, url: "https://openai.com" },
      { name: "Notion", icon: null, url: null }, // no row
      { name: "next.js", icon: null, url: null }, // row without icon or URL: name from the row, no icon
    ]);
    const triage = agents.items.find((i) => i.name === "Triage agent")!;
    expect(triage.tools[0]!.icon!.src).toMatch(/^\/logo\/eeeeeeee000000000000000000000001\?v=[\w-]{12}$/);
    expect(triage.tools[0]!.url).toBe("https://claude.ai");
    expect(JSON.stringify(agents)).not.toMatch(/amazonaws|X-Amz/);
    // The /logo proxy can serve tool icons: they are in the file manifest like project logos.
    const m = manifestFromRaw(raw);
    expect(m.logos["eeeeeeee000000000000000000000001"]).toMatchObject({ source: "icon" });
    expect(m.sources?.tools).toBe(TOOLS_DS);
    // Everything outside the agents section is unchanged by the tools database.
    const plain = mapResume(await read(withAgents()), { renderedAt });
    expect({ ...mapResume(raw, { renderedAt }), agents: undefined, meta: undefined }).toEqual({ ...plain, agents: undefined, meta: undefined });
  });

  it("falls back to the database title when the page has no agents heading", async () => {
    const { agents } = mapResume(await read(withAgents({ heading: false })), { renderedAt });
    expect(agents.section).toEqual({ title: "Agent Projects", intro: "" });
    expect(agents.items).toHaveLength(3);
  });

  it("shows every row when the database has no Published checkbox", async () => {
    const rows = [row("cccccccc-0000-0000-0000-000000000009", { name: "A", published: null }), row("cccccccc-0000-0000-0000-000000000008", { name: "B", published: null })];
    const { agents } = mapResume(await read(withAgents({ rows })), { renderedAt });
    expect(agents.items.map((i) => i.name)).toEqual(["A", "B"]);
  });

  it("a page without an agents heading or database has an empty model", async () => {
    const { agents } = mapResume(await read(recordingJson as Recording), { renderedAt });
    expect(agents).toEqual({ section: null, items: [] });
  });

  it("copies of the raw read cached before the agents section existed still map", async () => {
    const raw = await read(recordingJson as Recording);
    const old = JSON.parse(JSON.stringify(raw));
    delete old.agents;
    delete old.tools;
    delete old.page.agents;
    expect(mapResume(old, { renderedAt }).agents).toEqual({ section: null, items: [] });
  });
});
