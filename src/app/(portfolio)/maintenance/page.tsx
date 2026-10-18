import type { Metadata } from "next";

import Maintenance from "@/src/components/portfolio/Maintenance";

/**
 * Shown when Notion (the only content source) fails or times out on a request: the home page redirects
 * here, and src/proxy.ts serves it with 503 + Retry-After so search engines keep the last indexed page
 * and retry later. Static UI chrome only (no content: Notion is down at this point).
 */
export const metadata: Metadata = {
  title: { absolute: "Under maintenance" },
  robots: { index: false, follow: false },
};

const MaintenancePage = () => <Maintenance retryHref="/" />;

export default MaintenancePage;
