"use client";

import { useLayoutEffect } from "react";

/**
 * One tiny island that powers the Magic UI "blur fade" for every server-rendered
 * `[data-reveal]` element. Sections stay Server Components; no per-section client wrappers.
 */
const RevealOnScroll = () => {
  // Before the first paint, so a page opened from a link never flashes empty.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const all = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    // Anything already on screen at hydration stays visible (no hide-then-fade): it was painted
    // server-side, and re-hiding it would push LCP back to after hydration + the transition.
    const fold = window.innerHeight;
    const els = all.filter((el) => {
      const onScreen = el.getBoundingClientRect().top < fold;
      if (onScreen) el.dataset.revealed = "true";
      return !onScreen;
    });
    root.dataset.reveal = "ready";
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
