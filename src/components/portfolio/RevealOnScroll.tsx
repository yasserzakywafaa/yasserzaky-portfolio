"use client";

import { useEffect } from "react";

/**
 * One tiny island that powers the Magic UI "blur fade" for every server-rendered
 * `[data-reveal]` element. Sections stay Server Components; no per-section client wrappers.
 */
const RevealOnScroll = () => {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.reveal = "ready";
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((el) => (el.dataset.revealed = "true"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.revealed = "true";
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
};

export default RevealOnScroll;
