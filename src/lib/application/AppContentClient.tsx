"use client";

import "./App.scss";
import "./shared/axiosConfig";

import { black, darkTheme, lightTheme, white } from "./shared/themes";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

import APP_CONSTANTS from "./shared/app_constants";
import CookiePolicy from "@/src/components/shared/CookiePolicy/CookiePolicy";
import Ga4PageView from "@/src/components/analytics/Ga4PageView";
import Ga4ScrollDepth from "@/src/components/analytics/Ga4ScrollDepth";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import LoaderSpinner from "@/src/components/Loader/LoaderSpinner";
import { LoaderVariantEnum } from "@/src/lib/application/shared/types";
import { useApplicationContext } from "./store/Provider";

interface AppSetupProps {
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

const AppSetup = ({ children }: AppSetupProps) => {
  const router = useRouter();

  const {
    store: { state },
    manager: { handleInitialAuthentication },
  } = useApplicationContext();

  useEffect(() => {
    applyThemeToDOM(state.themeMode);
    void (async () => {
      const redirectTo = await handleInitialAuthentication();
      if (redirectTo) {
        router.replace(redirectTo);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeTheme = state.themeMode === "light" ? lightTheme : darkTheme;

  return (
    <ThemeProvider theme={activeTheme}>
      <CssBaseline />
      <CookiePolicy />
      {state.isFetchingUserInfo && (
        <LoaderSpinner variant={LoaderVariantEnum.Dots} />
      )}
      {!state.isFetchingUserInfo && children}
    </ThemeProvider>
  );
};

interface AppContentClientProps {
  children: React.ReactNode;
}

const AppContentClient = ({ children }: AppContentClientProps) => {
  return (
    <>
      <Ga4PageView />
      <Ga4ScrollDepth />
      <AppSetup>{children}</AppSetup>
    </>
  );
};

export default AppContentClient;
