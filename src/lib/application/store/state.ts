"use client";

import APP_CONSTANTS from "../shared/app_constants";
import { PaletteMode } from "@mui/material";

export interface ApplicationInitialState {
  isFetching: boolean;
  themeMode: PaletteMode;
}

export const getThemePreference = (): PaletteMode => {
  if (typeof window === "undefined") {
    return "dark";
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
