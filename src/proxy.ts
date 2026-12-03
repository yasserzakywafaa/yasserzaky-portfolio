import { NextRequest, NextResponse } from "next/server";

/**
 * Gives /maintenance its 503 status. The matcher keeps this proxy off every other request
 * (Vercel Hobby request budget), except the optional `/maintenance.json` it also admits, which passes through.
 */

/** 503 for the maintenance page: crawlers keep the last good page and retry; nothing is cached. */
const MAINTENANCE_HEADERS = {
  "retry-after": "120",
  "cache-control": "no-store",
  "x-robots-tag": "noindex",
};

export function proxy(request: NextRequest) {
  // The matcher also accepts an optional ".json" suffix; only the exact page gets the 503.
  if (request.nextUrl.pathname !== "/maintenance") return NextResponse.next();
  return NextResponse.rewrite(new URL("/maintenance", request.url), { status: 503, headers: MAINTENANCE_HEADERS });
}

export const config = {
  matcher: ["/maintenance"],
};
