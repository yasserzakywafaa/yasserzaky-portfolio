"use client";

import "./App.scss";

import { black, darkTheme, lightTheme, white } from "./shared/themes";
import { useEffect } from "react";

import APP_CONSTANTS from "./shared/app_constants";
import CookiePolicy from "@/src/components/shared/CookiePolicy/CookiePolicy";
import Ga4PageView from "@/src/components/analytics/Ga4PageView";
import Ga4ScrollDepth from "@/src/components/analytics/Ga4ScrollDepth";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { useApplicationContext } from "./store/Provider";

interface ClientSideWrapperProps {
  children: React.ReactNode;
}

const applyThemeToDOM = (theme: "light" | "dark") => {
  const themeColorMetaTag = document.getElementById("theme-color");

  switch (theme) {
    case "light":
      themeColorMetaTag && themeColorMetaTag.setAttribute("content", white);
      document.body.classList.remove(APP_CONSTANTS.APP_THEME_CLASS.DARK);
      document.body.classList.add(APP_CONSTANTS.APP_THEME_CLASS.LIGHT);
      break;

    case "dark":
      themeColorMetaTag && themeColorMetaTag.setAttribute("content", black);
      document.body.classList.remove(APP_CONSTANTS.APP_THEME_CLASS.LIGHT);
      document.body.classList.add(APP_CONSTANTS.APP_THEME_CLASS.DARK);
      break;
  }
};

const ClientSideWrapper = ({ children }: ClientSideWrapperProps) => {
  const {
    store: { state },
  } = useApplicationContext();

  useEffect(() => {
    applyThemeToDOM(state.themeMode);
  }, [state.themeMode]);

  const activeTheme = state.themeMode === "light" ? lightTheme : darkTheme;

  return (
    <ThemeProvider theme={activeTheme}>
      <CssBaseline />
      <Ga4PageView />
      <Ga4ScrollDepth />
      <CookiePolicy />
      {children}
    </ThemeProvider>
  );
};

export default ClientSideWrapper;
