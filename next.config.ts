import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["openai", "mongodb", "@yasserzakywafaa/server-core"],
  async redirects() {
    return [];
  },
  images: {
    remotePatterns: [
      // Add hostnames you actually use, e.g. Google avatar CDN:
      // { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
};

export default nextConfig;
