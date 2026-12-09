"use client";

import { useColorScheme } from "@mui/material/styles";
import { useThemeSwitcher, type ThemePreference } from "@yasserzakywafaa/client-core/web";

/**
 * Bridges MUI's color scheme to client-core's headless theme switcher
 * (System · Light · Dark), so Portfolio shares the logic and keeps its own look.
 */
export const usePortfolioColorMode = () => {
  const { mode, systemMode, setMode } = useColorScheme();
  const preference: ThemePreference = mode ?? "system";
  const resolved = mode === "system" ? systemMode : mode;
  const switcher = useThemeSwitcher({ value: preference, onChange: setMode });
  return { mode: resolved, preference, ...switcher };
};
