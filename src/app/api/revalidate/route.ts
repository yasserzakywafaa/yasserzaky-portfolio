import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

import { RESUME_CACHE_TAG } from "@/src/lib/portfolio/resume/getResume";

export const runtime = "nodejs";

const safeEqual = (a: string, b: string) => {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
};

/**
 * On-demand refresh after a Notion edit: POST /api/revalidate?secret=REVALIDATE_SECRET
 * (or header `x-revalidate-secret`). Marks the "resume" tag stale with stale-while-revalidate
 * semantics ("max"): the next visit gets the current page and triggers a background re-read, and if
 * Notion fails that re-read the last good page keeps being served (a hard expire would 500 instead).
 */
export async function POST(request: NextRequest) {
  const expected = process.env.REVALIDATE_SECRET;
  if (!expected) {
    return NextResponse.json({ ok: false, error: "REVALIDATE_SECRET not configured" }, { status: 503 });
  }
  const given = request.nextUrl.searchParams.get("secret") ?? request.headers.get("x-revalidate-secret") ?? "";
  if (!safeEqual(given, expected)) {
    return NextResponse.json({ ok: false, error: "invalid secret" }, { status: 401 });
  }

  revalidateTag(RESUME_CACHE_TAG, "max");
  return NextResponse.json({ ok: true, revalidated: [RESUME_CACHE_TAG], at: new Date().toISOString() });
}
