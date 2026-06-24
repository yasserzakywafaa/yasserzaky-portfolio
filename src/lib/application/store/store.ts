"use client";

import { ApplicationInitialState, getApplicationInitialState } from "./state";
import { black, white } from "../shared/themes";

import APP_CONSTANTS from "../shared/app_constants";
import { useState } from "react";

export interface ApplicationStore {
  state: ApplicationInitialState;
  updateState: (newState: ApplicationInitialState) => void;
  handleIsFetching: (handleIsFetching: boolean) => void;
  setPreviousUrl: (previousUrl: string) => void;
  toggleThemeMode: () => void;
}

const useApplicationStore = (): ApplicationStore => {
  const [state, setState] = useState<ApplicationInitialState>(
    getApplicationInitialState(),
  );

  const updateState = (newState: ApplicationInitialState) => {
    setState(newState);
  };

  const handleIsFetching = (isFetching: boolean) => {
    setState((prev) => ({
      ...prev,
      isFetching,
    }));
  };

  const setPreviousUrl = (previousUrl: string) => {
    setState((prev) => ({
      ...prev,
      previousUrl,
    }));
  };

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

  const toggleThemeMode = () => {
    let appTheme = state.themeMode;

    setState((prev) => {
      appTheme = prev.themeMode === "dark" ? "light" : "dark";
      return {
        ...prev,
        themeMode: appTheme,
      };
    });

    localStorage.setItem(
      APP_CONSTANTS.DESIGN.LOCAL_STORAGE_APP_THEME,
      appTheme,
    );

    applyThemeToDOM(appTheme);
  };

  return {
    state,
    updateState,
    handleIsFetching,
    setPreviousUrl,
    toggleThemeMode,
  };
};

export default useApplicationStore;
