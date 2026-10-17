"use client";

import { useEffect } from "react";

import Maintenance from "@/src/components/portfolio/Maintenance";

/**
 * Only reached when Notion fails and there is no good page to serve: failed ISR revalidations keep
 * the last good page, and failed builds keep the previous deployment.
 */
const PortfolioError = ({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) => {
  useEffect(() => {
    console.error("[portfolio] render failed:", error.digest ?? error.message);
  }, [error]);
  return <Maintenance email={process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || null} onRetry={reset} />;
};

export default PortfolioError;
