import { NextRequest, NextResponse } from "next/server";

/**
 * Gives /maintenance its 503 status. The matcher keeps this proxy off every other request
 * (Vercel Hobby request budget).
 */

/** 503 for the maintenance page: crawlers keep the last good page and retry; nothing is cached. */
const MAINTENANCE_HEADERS = {
  "retry-after": "120",
  "cache-control": "no-store",
  "x-robots-tag": "noindex",
};

export function proxy(request: NextRequest) {
  return NextResponse.rewrite(new URL("/maintenance", request.url), { status: 503, headers: MAINTENANCE_HEADERS });
}

export const config = {
  matcher: ["/maintenance"],
};
