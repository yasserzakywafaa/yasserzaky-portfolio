import { NextRequest, NextResponse } from "next/server";

/**
 * This repo started from nextjs-api-boilerplate, whose demo pages and APIs (auth, dashboard,
 * OpenAI, email, n8n) still compile but are not part of the portfolio. They answer 404 with the
 * portfolio's not-found page unless ENABLE_BOILERPLATE_ROUTES=1. It also gives /maintenance its 503.
 * The matcher keeps this proxy off every other portfolio request (Vercel Hobby request budget).
 */
const boilerplateEnabled = process.env.ENABLE_BOILERPLATE_ROUTES === "1";

/** 503 for the maintenance page: crawlers keep the last good page and retry; nothing is cached. */
const MAINTENANCE_HEADERS = {
  "retry-after": "120",
  "cache-control": "no-store",
  "x-robots-tag": "noindex",
};

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/maintenance") {
    return NextResponse.rewrite(new URL("/maintenance", request.url), { status: 503, headers: MAINTENANCE_HEADERS });
  }

  if (!boilerplateEnabled) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Not found" }, { status: 404, headers: { "x-robots-tag": "noindex" } });
    }
    // Rewrite to a path that matches no route so Next renders app/not-found.tsx with a 404 status.
    return NextResponse.rewrite(new URL("/_not-found-boilerplate", request.url));
  }

  if (!pathname.startsWith("/dashboard")) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("accessToken")?.value;
  if (!accessToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/maintenance",
    "/dashboard/:path*",
    "/home",
    "/login",
    "/register",
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms-and-conditions",
    "/api/v1/:path*",
  ],
};
