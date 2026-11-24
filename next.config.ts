import path from "node:path";

import type { NextConfig } from "next";

/**
 * Security headers for every response. HSTS is added by Vercel. No full CSP yet: MUI/Emotion and
 * the theme script inject inline styles/scripts (nonce-based CSP would force dynamic rendering).
 * frame-ancestors 'self' keeps the /resume PDF embeddable on this site only.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
];

const indexable = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : true;

const nextConfig: NextConfig = {
  serverExternalPackages: ["openai", "mongodb", "@yasserzakywafaa/server-core"],
  poweredByHeader: false,
  // /workspace has its own lockfile; pin the root so tracing/turbopack use this app.
  turbopack: { root: path.resolve(__dirname) },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Previews (and any non-production Vercel deploy) stay out of search results.
      ...(indexable ? [] : [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }]),
      // Self-hosted fonts are content-addressed by Next (/_next/static/media) but /fonts/* is public too.
      { source: "/fonts/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/icons/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, s-maxage=604800" }] },
    ];
  },
  async redirects() {
    return [];
  },
  images: {
    remotePatterns: [],
  },
  // The /design OG card reads a static Cairo font from public/ at request time.
  outputFileTracingIncludes: {
    "/design/opengraph-image": ["./public/fonts/Cairo/*.woff"],
  },
};

export default nextConfig;
