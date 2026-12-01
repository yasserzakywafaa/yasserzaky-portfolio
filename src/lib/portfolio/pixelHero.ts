/**
 * Pure helpers for the hero's pixel effects (PixelField + PixelPortrait). No DOM access here so the
 * maths can be unit-tested in the node test environment.
 */

/** Side of one pixel-field cell in CSS px (grid line = 1px, lit cell fills the rest). */
export const FIELD_CELL = 16;
/** Pointer influence radius for the pixel field, CSS px. */
export const FIELD_RADIUS = 104;
/** Per-frame multiplier applied to a lit cell's intensity. */
export const FIELD_DECAY = 0.92;
/** A lit cell below this intensity is dropped (lets the render loop go fully idle). */
export const FIELD_MIN_INTENSITY = 0.03;
/** Peak opacity of a lit cell. */
export const FIELD_PEAK_ALPHA = 0.85;

/** Internal bitmap size of the portrait canvas (the box is CSS-scaled, ≥2x for the 116px avatar). */
export const PORTRAIT_SIZE = 256;
/** Pixel block sizes (in portrait-canvas px) for the intro, coarse → fine; the real image follows. */
export const INTRO_BLOCKS = [48, 32, 24, 16, 12, 8, 6, 4, 3, 2] as const;
/** Time each intro step is shown. 10 steps ≈ 0.9 s. */
export const INTRO_STEP_MS = 90;
/** Side of the square pixel lens that follows the pointer, portrait-canvas px. */
export const LENS_SIZE = 64;
/** The lens snaps to this grid so it moves in pixel-art steps. */
export const LENS_SNAP = 16;
/** Block size used inside the lens. */
export const LENS_BLOCK = 12;

export interface LitCell {
  col: number;
  row: number;
  /** 0..1, 1 at the pointer. */
  intensity: number;
}

export const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

export const snapToGrid = (value: number, grid: number): number => Math.round(value / grid) * grid;

/** Cells of a `cols × rows` grid whose centre is within `radius` of (x, y), with a linear falloff. */
export const cellsNear = (
  x: number,
  y: number,
  cols: number,
  rows: number,
  cell: number,
  radius: number,
): LitCell[] => {
  if (cols <= 0 || rows <= 0 || cell <= 0 || radius <= 0) return [];
  const out: LitCell[] = [];
  const c0 = Math.max(0, Math.floor((x - radius) / cell));
  const c1 = Math.min(cols - 1, Math.floor((x + radius) / cell));
  const r0 = Math.max(0, Math.floor((y - radius) / cell));
  const r1 = Math.min(rows - 1, Math.floor((y + radius) / cell));
  for (let row = r0; row <= r1; row++) {
    for (let col = c0; col <= c1; col++) {
      const d = Math.hypot(col * cell + cell / 2 - x, row * cell + cell / 2 - y);
      if (d < radius) out.push({ col, row, intensity: 1 - d / radius });
    }
  }
  return out;
};

/** Square lens centred on (x, y), snapped to the grid and kept inside a `bound × bound` bitmap. */
export const lensRect = (
  x: number,
  y: number,
  size: number = LENS_SIZE,
  snap: number = LENS_SNAP,
  bound: number = PORTRAIT_SIZE,
): { x: number; y: number; size: number } => ({
  x: clamp(snapToGrid(x - size / 2, snap), 0, bound - size),
  y: clamp(snapToGrid(y - size / 2, snap), 0, bound - size),
  size,
});
