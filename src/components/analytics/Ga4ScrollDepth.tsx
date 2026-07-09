"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/src/lib/utils/ga4";

const SCROLL_MILESTONES = [25, 50, 75, 100] as const;

const Ga4ScrollDepth = () => {
  const pathname = usePathname();
  const firedMilestones = useRef<Set<number>>(new Set());

  useEffect(() => {
    firedMilestones.current = new Set();
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => {
      if (!pathname) return;

      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = document.documentElement.clientHeight;
      const maxScroll = scrollHeight - clientHeight;

      if (maxScroll <= 0) return;

      const scrollPercent = Math.round((window.scrollY / maxScroll) * 100);

      for (const milestone of SCROLL_MILESTONES) {
        if (
          scrollPercent >= milestone &&
          !firedMilestones.current.has(milestone)
        ) {
          firedMilestones.current.add(milestone);
          trackEvent("scroll_depth", {
            percent: milestone,
            page_path: pathname,
          });
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [pathname]);

  return null;
};

export default Ga4ScrollDepth;
