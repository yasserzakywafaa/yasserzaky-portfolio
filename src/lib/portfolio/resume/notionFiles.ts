import "server-only";

import type { RichTextItemResponse } from "@notionhq/client";

import { getRawResume } from "./getResume";
import { notionClient, notionEnv } from "./notionEnv";

type FileLike = { type: string; file?: { url: string }; external?: { url: string } } | null | undefined;
const urlOf = (f: FileLike) => (f?.type === "file" ? f.file?.url : f?.type === "external" ? f.external?.url : undefined);

/** Fresh signed URL of the Resume page icon (Notion file URLs expire after ~1h, so never cache the URL). */
export const freshAvatarUrl = async () => {
  const page = await notionClient().pages.retrieve({ page_id: notionEnv().pageId });
  return "icon" in page ? urlOf(page.icon as FileLike) : undefined;
};

/** Fresh signed URL for the n-th resume PDF on the page (block ids come from the cached page read). */
export const freshResumeFile = async (index: number) => {
  const raw = await getRawResume(notionEnv().pageId);
  const meta = raw.resumeFiles[index];
  if (!meta) return null;
  const block = await notionClient().blocks.retrieve({ block_id: meta.blockId });
  if (!("type" in block) || (block.type !== "file" && block.type !== "pdf")) return null;
  const data = (block as unknown as Record<string, FileLike & { caption?: RichTextItemResponse[] }>)[block.type];
  const url = urlOf(data);
  return url ? { url, fileName: meta.fileName } : null;
};

/** Proxies a resume PDF with a CDN cache well inside the signed-URL lifetime (Hobby request cap). */
export const resumePdfResponse = async (request: Request, index: number) => {
  try {
    const file = await freshResumeFile(index);
    if (!file) return new Response("Not found", { status: 404, headers: { "cache-control": "public, s-maxage=300" } });
    const upstream = await fetch(file.url, { cache: "no-store" });
    if (!upstream.ok || !upstream.body) throw new Error(`Notion file responded ${upstream.status}`);
    const download = new URL(request.url).searchParams.get("download") === "1";
    const ascii = file.fileName.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "");
    return new Response(upstream.body, {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `${download ? "attachment" : "inline"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
        // 30 min at the edge (< ~1h signed-URL expiry is irrelevant once bytes are cached, but keeps content fresh)
        "cache-control": "public, max-age=0, s-maxage=1800, stale-while-revalidate=600",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    console.error("[resume-pdf]", error instanceof Error ? error.message : error);
    return new Response("Resume temporarily unavailable", { status: 502, headers: { "cache-control": "no-store" } });
  }
};
