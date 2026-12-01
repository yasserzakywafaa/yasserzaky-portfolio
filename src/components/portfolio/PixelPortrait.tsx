"use client";

import { useEffect, useRef, type ReactNode } from "react";

import {
  INTRO_BLOCKS,
  INTRO_STEP_MS,
  LENS_BLOCK,
  PORTRAIT_SIZE,
  lensRect,
} from "@/src/lib/portfolio/pixelHero";

const ACCENT_FALLBACK = "#FDB94D";

/**
 * Wraps the server-rendered avatar `<img>` (children) and adds two pixel effects on a canvas laid
 * over it: an intro where the portrait sharpens from coarse pixels, and a square "pixel lens" that
 * follows a mouse/pen pointer. Click/tap replays the intro.
 *
 * The real image stays in the HTML and is never replaced, so LCP, SEO and no-JS are unchanged; the
 * canvas is decorative (`aria-hidden`) and is cleared as soon as an effect ends. Nothing runs under
 * `prefers-reduced-motion`. The picture comes from the Notion page icon via the same-origin
 * `/avatar` proxy, so it can be drawn to a canvas without CORS.
 */
const PixelPortrait = ({ children }: { children: ReactNode }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const img = wrap?.querySelector("img");
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !img || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const small = document.createElement("canvas");
    const sctx = small.getContext("2d");
    if (!sctx) return;

    const accent =
      getComputedStyle(document.documentElement).getPropertyValue("--pf-accent-fill").trim() || ACCENT_FALLBACK;
    let timer = 0;
    let raf = 0;
    let introRunning = false;
    let ready = false;
    let lens: { x: number; y: number } | null = null;

    /** Draw the portrait as blocks of `block` canvas px (optionally only inside a square clip). */
    const pixelate = (block: number, clip?: { x: number; y: number; size: number }) => {
      const n = Math.max(1, Math.ceil(PORTRAIT_SIZE / block));
      small.width = n;
      small.height = n;
      sctx.imageSmoothingEnabled = true;
      sctx.imageSmoothingQuality = "high";
      sctx.drawImage(img, 0, 0, n, n);
      ctx.imageSmoothingEnabled = false;
      ctx.save();
      if (clip) {
        ctx.beginPath();
        ctx.rect(clip.x, clip.y, clip.size, clip.size);
        ctx.clip();
      }
      ctx.drawImage(small, 0, 0, n, n, 0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);
      ctx.restore();
    };

    const clear = () => ctx.clearRect(0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);

    const drawLens = () => {
      raf = 0;
      clear();
      if (!lens || introRunning) return;
      const r = lensRect(lens.x, lens.y);
      pixelate(LENS_BLOCK, r);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.strokeRect(r.x + 1.5, r.y + 1.5, r.size - 3, r.size - 3);
    };

    const playIntro = () => {
      window.clearInterval(timer);
      introRunning = true;
      let i = 0;
      const step = () => {
        const block = INTRO_BLOCKS[i];
        clear();
        if (block === undefined) {
          window.clearInterval(timer);
          introRunning = false;
          return; // canvas stays empty: the sharp <img> underneath is what the visitor sees
        }
        pixelate(block);
        i++;
      };
      step();
      timer = window.setInterval(step, INTRO_STEP_MS);
    };

    const start = () => {
      ready = true;
      playIntro();
    };

    if (img.complete && img.naturalWidth > 0) start();
    else img.addEventListener("load", start, { once: true });

    const onMove = (e: PointerEvent) => {
      if (!ready || introRunning || e.pointerType === "touch") return;
      const rect = wrap.getBoundingClientRect();
      lens = {
        x: ((e.clientX - rect.left) / rect.width) * PORTRAIT_SIZE,
        y: ((e.clientY - rect.top) / rect.height) * PORTRAIT_SIZE,
      };
      if (!raf) raf = requestAnimationFrame(drawLens);
    };
    const onLeave = () => {
      lens = null;
      if (!raf) raf = requestAnimationFrame(drawLens);
    };
    const onClick = () => {
      if (ready) playIntro();
    };

    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    wrap.addEventListener("click", onClick);
    return () => {
      window.clearInterval(timer);
      if (raf) cancelAnimationFrame(raf);
      img.removeEventListener("load", start);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      wrap.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div ref={wrapRef} style={{ position: "relative", width: "100%", height: "100%" }}>
      {children}
      <canvas
        ref={canvasRef}
        width={PORTRAIT_SIZE}
        height={PORTRAIT_SIZE}
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
      />
    </div>
  );
};

export default PixelPortrait;
