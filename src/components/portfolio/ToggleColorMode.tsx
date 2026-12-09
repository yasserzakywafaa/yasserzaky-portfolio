"use client";

import ModeNightRoundedIcon from "@mui/icons-material/ModeNightRounded";
import SettingsBrightnessRoundedIcon from "@mui/icons-material/SettingsBrightnessRounded";
import WbSunnyRoundedIcon from "@mui/icons-material/WbSunnyRounded";
import { useColorScheme } from "@mui/material/styles";
import { ThemeSwitcher, type ThemePreference } from "@yasserzakywafaa/client-core/web";

import { trackEvent } from "@/src/lib/analytics/track";

const ICONS: Record<ThemePreference, React.ReactNode> = {
  system: <SettingsBrightnessRoundedIcon fontSize="small" />,
  light: <WbSunnyRoundedIcon fontSize="small" />,
  dark: <ModeNightRoundedIcon fontSize="small" />,
};

/**
 * System · Light · Dark: client-core's `ThemeSwitcher` (segmented) drawn in Portfolio's quiet
 * round-icon style. MUI's `useColorScheme` stores the choice.
 */
const ToggleColorMode = () => {
  const { mode, setMode } = useColorScheme();
  const preference: ThemePreference = mode ?? "system";

  return (
    <ThemeSwitcher
      variant="segmented"
      showLabel={false}
      value={preference}
      onChange={(next) => {
        if (next === preference) return;
        trackEvent("theme_toggle", { from_theme: preference, to_theme: next });
        setMode(next);
      }}
      icons={ICONS}
      slotProps={{
        group: { border: 0, gap: 0.25 },
        option: {
          width: 32,
          height: 32,
          borderRadius: "50%",
          "& svg": { fontSize: 20 },
          "&:hover": { color: "text.primary", bgcolor: "action.hover" },
          '&[aria-pressed="true"], &[aria-pressed="true"]:hover': { color: "text.primary", bgcolor: "action.selected" },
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
