"use client";

import { useColorScheme } from "@mui/material/styles";
import { ThemeSwitcher, type ThemePreference } from "@yasserzakywafaa/client-core/web";

import { trackEvent } from "@/src/lib/analytics/track";
import { pixel } from "@/src/lib/portfolio/theme/portfolioTheme";

/** 10×10 pixel-art glyph drawn at 20px (2px per cell), so every edge lands on a whole pixel. */
const PixelIcon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 10 10" width={20} height={20} shapeRendering="crispEdges" fill="currentColor" aria-hidden="true" focusable="false">
    <path d={d} />
  </svg>
);

/** Monitor with the left half filled: "follows the system". */
const SYSTEM = "M0 1h10v1H0zM0 7h10v1H0zM0 2h1v5H0zM9 2h1v5H9zM1 2h4v5H1zM4 8h2v1H4zM2 9h6v1H2z";
/** Square sun with straight and diagonal rays. */
const SUN = "M3 3h4v4H3zM4 0h2v2H4zM4 8h2v2H4zM0 4h2v2H0zM8 4h2v2H8zM1 1h1v1H1zM8 1h1v1H8zM1 8h1v1H1zM8 8h1v1H8z";
/** Crescent moon. */
const MOON = "M3 0h3v1H3zM1 1h3v1H1zM1 2h2v1H1zM0 3h3v4H0zM8 6h2v1H8zM1 7h3v1H1zM6 7h3v1H6zM2 8h6v1H2zM3 9h4v1H3z";

const ICONS: Record<ThemePreference, React.ReactNode> = {
  system: <PixelIcon d={SYSTEM} />,
  light: <PixelIcon d={SUN} />,
  dark: <PixelIcon d={MOON} />,
};

/**
 * System · Light · Dark: client-core's `ThemeSwitcher` (segmented) in Portfolio's pixel-art chrome:
 * square cells, pixel glyphs, 1px ink frame with the hard offset shadow, CV-yellow selection.
 * MUI's `useColorScheme` stores the choice.
 */
const ToggleColorMode = () => {
  const { mode, setMode } = useColorScheme();
  const preference: ThemePreference = mode ?? "dark";

  return (
    <ThemeSwitcher
      variant="segmented"
      showLabel={false}
      wipe
      value={preference}
      onChange={(next) => {
        if (next === preference) return;
        trackEvent("theme_toggle", { from_theme: preference, to_theme: next });
        setMode(next);
      }}
      icons={ICONS}
      slotProps={{
        group: { border: "1px solid", borderColor: pixel.line, borderRadius: 0, boxShadow: pixel.shadowSm, bgcolor: "background.paper" },
        option: {
          width: 32,
          height: 30,
          borderRadius: 0,
          color: "text.secondary",
          "& + &": { borderLeft: "1px solid", borderColor: pixel.line },
          "&:hover": { color: "text.primary", bgcolor: "action.hover" },
          '&[aria-pressed="true"], &[aria-pressed="true"]:hover': { color: pixel.onFill, bgcolor: pixel.fill },
          "&:focus-visible": { outlineOffset: -3 },
          // Forced colors drop the selected background; use system highlight colours instead.
          "@media (forced-colors: active)": {
            '&[aria-pressed="true"]': { forcedColorAdjust: "none", bgcolor: "Highlight", color: "HighlightText" },
          },
        },
      }}
    />
  );
};

export default ToggleColorMode;
