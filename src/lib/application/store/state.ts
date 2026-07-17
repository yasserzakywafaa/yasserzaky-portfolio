"use client";

import APP_CONSTANTS from "../shared/app_constants";
import type { AuthUser } from "../shared/authTypes";
import { PaletteMode } from "@mui/material";

export interface ApplicationInitialState {
  isFetching: boolean;
  isFetchingUserInfo: boolean;
  themeMode: PaletteMode;
  auth: {
    user: AuthUser | null;
    isAuthenticated: boolean;
  };
}

export const getThemePreference = (
  user?: AuthUser | null,
): PaletteMode => {
  if (user?.preferences?.theme) {
    return user.preferences.theme;
  }

  if (typeof window === "undefined") {
    return "dark";
  }

  const storedTheme = localStorage.getItem(
    APP_CONSTANTS.DESIGN.LOCAL_STORAGE_APP_THEME,
  ) as PaletteMode;

  return storedTheme || "dark";
};

/** Matches aodit: auth starts empty; hydrate via handleInitialAuthentication. */
export const getApplicationInitialState = (): ApplicationInitialState => {
  if (typeof window === "undefined") {
    return {
      isFetching: false,
      isFetchingUserInfo: true,
      themeMode: "dark",
      auth: {
        user: null,
        isAuthenticated: false,
      },
    };
  }

  return {
    isFetching: false,
    isFetchingUserInfo: true,
    themeMode: getThemePreference(),
    auth: {
      user: null,
      isAuthenticated: false,
    },
  };
};
