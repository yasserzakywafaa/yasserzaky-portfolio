"use client";

import Box from "@mui/material/Box";
import ModeNightRoundedIcon from "@mui/icons-material/ModeNightRounded";
import SettingsBrightnessRoundedIcon from "@mui/icons-material/SettingsBrightnessRounded";
import WbSunnyRoundedIcon from "@mui/icons-material/WbSunnyRounded";
import type { ThemePreference } from "@yasserzakywafaa/client-core/web";

import { trackEvent } from "@/src/lib/analytics/track";
import { usePortfolioColorMode } from "./usePortfolioColorMode";

const ICONS: Record<ThemePreference, React.ReactNode> = {
  system: <SettingsBrightnessRoundedIcon fontSize="small" />,
  light: <WbSunnyRoundedIcon fontSize="small" />,
  dark: <ModeNightRoundedIcon fontSize="small" />,
};

/** System · Light · Dark in Portfolio's quiet icon style; the logic comes from client-core. */
const ToggleColorMode = () => {
  const { label, options, preference } = usePortfolioColorMode();

  return (
    <Box role="group" aria-label={label} sx={{ display: "inline-flex", gap: 0.25 }}>
      {options.map((option) => (
        <Box
          key={option.value}
          component="button"
          type="button"
          title={option.label}
          aria-label={option.label}
          aria-pressed={option.selected}
          onClick={() => {
            if (option.selected) return;
            trackEvent("theme_toggle", { from_theme: preference, to_theme: option.value });
            void option.select();
          }}
          sx={{
            display: "grid",
            placeItems: "center",
            width: 32,
            height: 32,
            p: 0,
            border: 0,
            borderRadius: "50%",
            cursor: "pointer",
            bgcolor: "transparent",
            color: "text.secondary",
            "&:hover": { color: "text.primary", bgcolor: "action.hover" },
            '&[aria-pressed="true"]': { color: "text.primary", bgcolor: "action.selected" },
            "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 },
            // Forced colors drop the selected background; use system highlight colours instead.
            "@media (forced-colors: active)": {
              '&[aria-pressed="true"]': { forcedColorAdjust: "none", bgcolor: "Highlight", color: "HighlightText" },
            },
          }}
        >
          {ICONS[option.value]}
        </Box>
      ))}
    </Box>
  );
};

export default ToggleColorMode;
