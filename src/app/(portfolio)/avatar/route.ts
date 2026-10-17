import { freshAvatarUrl } from "@/src/lib/portfolio/resume/notionFiles";

/**
 * The Notion page icon is the portrait. Notion file URLs expire (~1h), so the page never links them:
 * this route is static + ISR (1h) and re-fetches a fresh signed URL on regeneration. If Notion fails
 * during revalidation the throw keeps the last good image. next/image optimises "/avatar" as a local src.
 */
export const revalidate = 3600;

export const GET = async () => {
  const url = await freshAvatarUrl();
  if (!url) return new Response("No avatar in Notion", { status: 404 });
  const res = await fetch(url);
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || !type.startsWith("image/")) throw new Error(`Avatar fetch failed (${res.status} ${type})`);
  return new Response(await res.arrayBuffer(), { headers: { "content-type": type } });
};
