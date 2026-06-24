"use client";

import APP_CONSTANTS from "../shared/app_constants";
import { PaletteMode } from "@mui/material";

export interface ApplicationInitialState {
  isFetching: boolean;
  themeMode: PaletteMode;
}

export const getThemePreference = (): PaletteMode => {
  // Check if we're in a browser environment (not SSR)
  if (typeof window === "undefined") {
    return "dark"; // Default theme for SSR
  }

  const storedTheme = localStorage.getItem(
    APP_CONSTANTS.DESIGN.LOCAL_STORAGE_APP_THEME,
  ) as PaletteMode;

  return storedTheme || "dark";
};

export const getApplicationInitialState = (): ApplicationInitialState => {
  const appThemeMode = getThemePreference();

  return {
    isFetching: false,
    themeMode: appThemeMode,
  };
};
