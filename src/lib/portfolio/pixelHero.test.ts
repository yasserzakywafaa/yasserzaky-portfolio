import { describe, expect, it } from "vitest";

import { INTRO_BLOCKS, LENS_SIZE, PORTRAIT_SIZE, cellsNear, clamp, lensRect, snapToGrid } from "./pixelHero";

describe("pixelHero", () => {
  it("intro blocks go strictly from coarse to fine", () => {
    for (let i = 1; i < INTRO_BLOCKS.length; i++) {
      expect(INTRO_BLOCKS[i]!).toBeLessThan(INTRO_BLOCKS[i - 1]!);
    }
  });

  it("clamp and snapToGrid", () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
    expect(snapToGrid(23, 16)).toBe(16);
    expect(snapToGrid(25, 16)).toBe(32);
  });

  it("cellsNear lights the closest cell hardest and stays inside the radius", () => {
    const cells = cellsNear(40, 40, 10, 10, 16, 48);
    expect(cells.length).toBeGreaterThan(0);
    const best = cells.reduce((a, b) => (b.intensity > a.intensity ? b : a));
    // centre of cell (2,2) is (40,40)
    expect(best).toMatchObject({ col: 2, row: 2 });
    expect(best.intensity).toBeCloseTo(1, 5);
    for (const c of cells) {
      expect(c.intensity).toBeGreaterThan(0);
      expect(c.intensity).toBeLessThanOrEqual(1);
    }
  });

  it("cellsNear clips to the grid and handles empty input", () => {
    const cells = cellsNear(-500, -500, 4, 4, 16, 48);
    expect(cells).toEqual([]);
    const edge = cellsNear(0, 0, 3, 3, 16, 200);
    expect(edge.every((c) => c.col >= 0 && c.col < 3 && c.row >= 0 && c.row < 3)).toBe(true);
    expect(cellsNear(10, 10, 0, 5, 16, 50)).toEqual([]);
    expect(cellsNear(10, 10, 5, 5, 16, 0)).toEqual([]);
  });

  it("lensRect snaps to the grid and never leaves the bitmap", () => {
    const mid = lensRect(128, 128);
    expect(mid.size).toBe(LENS_SIZE);
    expect(mid.x % 16).toBe(0);
    expect(mid.y % 16).toBe(0);
    const topLeft = lensRect(-50, -50);
    expect(topLeft).toMatchObject({ x: 0, y: 0 });
    const bottomRight = lensRect(999, 999);
    expect(bottomRight.x + bottomRight.size).toBeLessThanOrEqual(PORTRAIT_SIZE);
    expect(bottomRight.y + bottomRight.size).toBeLessThanOrEqual(PORTRAIT_SIZE);
  });
});
