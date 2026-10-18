"use client";

import { useEffect } from "react";

import Maintenance from "@/src/components/portfolio/Maintenance";

/**
 * Last-resort boundary for unexpected render errors. Notion failures on the home page normally don't
 * get here: page.tsx redirects them to /maintenance, which is served with a 503 (see src/proxy.ts).
 */
const PortfolioError = ({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) => {
  useEffect(() => {
    console.error("[portfolio] render failed:", error.digest ?? error.message);
  }, [error]);
  return <Maintenance onRetry={reset} />;
};

export default PortfolioError;
