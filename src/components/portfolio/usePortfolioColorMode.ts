"use client";

import { useColorScheme } from "@mui/material/styles";

/** Resolves "system" to the actual scheme and exposes a toggle for the boilerplate's ToggleColorMode. */
export const usePortfolioColorMode = () => {
  const { mode, systemMode, setMode } = useColorScheme();
  const resolved = mode === "system" ? systemMode : mode;
  const toggle = () => setMode(resolved === "dark" ? "light" : "dark");
  return { mode: resolved, toggle };
};
