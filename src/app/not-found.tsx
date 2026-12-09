import "./(portfolio)/portfolio.css";

import type { Metadata } from "next";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import { Box, Button, Typography } from "@mui/material";

import ThemeColorSync from "@/src/components/portfolio/ThemeColorSync";
import PortfolioThemeProvider, {
  PORTFOLIO_THEME_STORAGE_KEY,
} from "@/src/components/portfolio/PortfolioThemeProvider";
import { pixel } from "@/src/lib/portfolio/theme/portfolioTheme";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

/** "404" drawn on a 3x5 pixel grid per digit, same chrome as the site (square, one hard shadow). */
const DIGITS: Record<string, string[]> = {
  "4": ["X.X", "X.X", "XXX", "..X", "..X"],
  "0": ["XXX", "X.X", "X.X", "X.X", "XXX"],
};

const PixelCode = () => {
  const cells: [number, number][] = [];
  "404".split("").forEach((d, i) =>
    (DIGITS[d] ?? []).forEach((row, y) => [...row].forEach((c, x) => c === "X" && cells.push([i * 4 + x, y]))),
  );
  return (
    <svg viewBox="-1 -1 13 7" width="208" height="112" aria-hidden="true" shapeRendering="crispEdges">
      {cells.map(([x, y]) => (
        <rect key={`s${x}-${y}`} x={x + 0.25} y={y + 0.25} width="1" height="1" fill="var(--pf-shadow-color)" />
      ))}
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="var(--pf-accent-fill)" />
      ))}
    </svg>
  );
};

const NotFound = () => (
  <>
    <InitColorSchemeScript attribute="class" defaultMode="dark" modeStorageKey={PORTFOLIO_THEME_STORAGE_KEY} />
    <ThemeColorSync />
    <PortfolioThemeProvider>
      <Box component="main" sx={{ minHeight: "100dvh", display: "grid", placeItems: "center", px: 3, py: 6, textAlign: "center" }}>
        <Box sx={{ maxWidth: 440, display: "grid", justifyItems: "center", gap: 2 }}>
          <PixelCode />
          <Typography variant="h1" sx={{ fontSize: { xs: "1.75rem", sm: "2.125rem" } }}>
            This page doesn&apos;t exist
          </Typography>
          <Typography sx={{ color: "text.secondary", lineHeight: 1.65 }}>
            The link may be old or mistyped. Everything lives on the home page.
          </Typography>
          <Button
            variant="contained"
            disableElevation
            href="/"
            sx={{ mt: 1, border: "1px solid", borderColor: pixel.line, boxShadow: pixel.shadowSm }}
          >
            Back to home
          </Button>
        </Box>
      </Box>
    </PortfolioThemeProvider>
  </>
);

export default NotFound;
