"use client";

import { useEffect, useRef } from "react";

import {
  FIELD_CELL,
  FIELD_DECAY,
  FIELD_MIN_INTENSITY,
  FIELD_PEAK_ALPHA,
  FIELD_RADIUS,
  cellsNear,
} from "@/src/lib/portfolio/pixelHero";

/** Faint grid line drawn with the theme's text colour, so it follows light/dark with no JS. */
const GRID_LINE = "color-mix(in srgb, var(--mui-palette-text-primary) 7%, transparent)";
const FADE = "radial-gradient(ellipse 62% 90% at 50% 36%, #000 28%, transparent 100%)";
const ACCENT_FALLBACK = "#FDB94D";
const AMBIENT_MS = 1100;

/**
 * Decorative pixel grid behind the hero. The grid itself is pure CSS (renders with the server HTML,
 * nothing to wait for); this island only paints the few glowing cells near the pointer on a canvas.
 * Zero work when idle (rAF runs only while cells are lit), paused when off-screen or the tab is
 * hidden, and nothing at all under `prefers-reduced-motion` (the static grid remains).
 * No Notion content is used: the colours come from the theme tokens.
 */
const PixelField = () => {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!host || !canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const accent =
      getComputedStyle(document.documentElement).getPropertyValue("--pf-accent-fill").trim() || ACCENT_FALLBACK;
    const lit = new Map<number, number>();
    let cols = 0;
    let rows = 0;
    let width = 0;
    let height = 0;
    let visible = true;
    let raf = 0;

    const frame = () => {
      raf = 0;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = accent;
      lit.forEach((intensity, key) => {
        const col = key % cols;
        const row = Math.floor(key / cols);
        ctx.globalAlpha = intensity * FIELD_PEAK_ALPHA;
        // +1: the first pixel of each cell is the CSS grid line.
        ctx.fillRect(col * FIELD_CELL + 1, row * FIELD_CELL + 1, FIELD_CELL - 1, FIELD_CELL - 1);
        const next = intensity * FIELD_DECAY;
        if (next < FIELD_MIN_INTENSITY) lit.delete(key);
        else lit.set(key, next);
      });
      ctx.globalAlpha = 1;
      if (lit.size > 0) kick();
    };

    const kick = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / FIELD_CELL);
      rows = Math.ceil(height / FIELD_CELL);
      lit.clear();
    };

    const light = (col: number, row: number, intensity: number) => {
      const key = row * cols + col;
      lit.set(key, Math.max(lit.get(key) ?? 0, intensity));
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!visible || cols === 0) return;
      const rect = host.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < -FIELD_RADIUS || y < -FIELD_RADIUS || x > width + FIELD_RADIUS || y > height + FIELD_RADIUS) return;
      for (const c of cellsNear(x, y, cols, rows, FIELD_CELL, FIELD_RADIUS)) light(c.col, c.row, c.intensity);
      kick();
    };

    // A few random cells now and then, so the hero is alive on touch screens too.
    const ambient = window.setInterval(() => {
      if (!visible || document.hidden || cols === 0) return;
      for (let i = 0; i < 3; i++) {
        light(Math.floor(Math.random() * cols), Math.floor(Math.random() * rows), 0.55 + Math.random() * 0.35);
      }
      kick();
    }, AMBIENT_MS);

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      kick();
    });
    ro.observe(host);
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible) kick();
    });
    io.observe(host);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.clearInterval(ambient);
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        top: 0,
        bottom: -40,
        left: "50%",
        width: "100vw",
        transform: "translateX(-50%)",
        zIndex: -1,
        pointerEvents: "none",
        backgroundImage: `linear-gradient(to right, ${GRID_LINE} 1px, transparent 1px), linear-gradient(to bottom, ${GRID_LINE} 1px, transparent 1px)`,
        backgroundSize: `${FIELD_CELL}px ${FIELD_CELL}px`,
        maskImage: FADE,
        WebkitMaskImage: FADE,
      }}
    >
      <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: "100%" }} />
    </div>
  );
};

export default PixelField;
