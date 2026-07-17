"use client";

import axios from "@/src/lib/application/shared/axiosConfig";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import type { AuthUser } from "@/src/lib/application/shared/authTypes";
import { getAxiosError } from "@/src/lib/utils/getAxiosError";
import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { ApplicationStore } from "./store";
import { getApplicationInitialState, getThemePreference } from "./state";

const getLocalStorageAuthItems = () => ({
  isAuthenticated:
    localStorage.getItem(APP_CONSTANTS.LOCAL_STORAGE.AUTHENTICATED) === "true",
  user: JSON.parse(
    localStorage.getItem(APP_CONSTANTS.LOCAL_STORAGE.USER) ?? "null",
  ) as AuthUser | null,
});

export interface ApplicationManager {
  handleIsFetching: (isFetching: boolean) => void;
  handleToggleThemeMode: () => void;
  handleSetAuthInfo: (auth: {
    isAuthenticated: boolean;
    user: AuthUser | null;
  }) => void;
  handleFetchUserInfo: () => Promise<AuthUser | null>;
  /** Returns a path to redirect to after an OAuth return, else null. */
  handleInitialAuthentication: () => Promise<string | null>;
  logout: () => Promise<void>;
}

export const useApplicationManager = (
  store: ApplicationStore,
): ApplicationManager => {
  const handleIsFetching = (isFetching: boolean) => {
    store.handleIsFetching(isFetching);
  };

  const handleToggleThemeMode = async () => {
    store.toggleThemeMode();
  };

  /** Same as aodit: write localStorage then update React auth state. */
  const handleSetAuthInfo = (authInfo: {
    isAuthenticated: boolean;
    user: AuthUser | null;
  }) => {
    localStorage.setItem(
      APP_CONSTANTS.LOCAL_STORAGE.USER,
      JSON.stringify(authInfo.user),
    );
    localStorage.setItem(
      APP_CONSTANTS.LOCAL_STORAGE.AUTHENTICATED,
      JSON.stringify(!!authInfo.user),
    );
    store.updateAuthInfo({
      isAuthenticated: !!authInfo.user,
      user: authInfo.user,
    });
  };

  const handleFetchUserInfo = async (): Promise<AuthUser | null> => {
    try {
      // Use fetch so anonymous 401s do not trigger Axios logout redirects.
      const response = await fetch(END_POINTS.AUTH.USER_INFO, {
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        return null;
      }

      const data = (await response.json()) as { user: AuthUser };
      return data.user ?? null;
    } catch (error) {
      console.error("Failed to get User Information:", error);
      return null;
    }
  };

  const handleInitialAuthentication = async (): Promise<string | null> => {
    const storedAuthInfo = getLocalStorageAuthItems();

    const initialTheme = getThemePreference(storedAuthInfo.user);
    document.body.classList.remove(
      APP_CONSTANTS.APP_THEME_CLASS.DARK,
      APP_CONSTANTS.APP_THEME_CLASS.LIGHT,
    );
    document.body.classList.add(
      initialTheme === "dark"
        ? APP_CONSTANTS.APP_THEME_CLASS.DARK
        : APP_CONSTANTS.APP_THEME_CLASS.LIGHT,
    );

    // OAuth return: server lands us on "/?authStatus=success&provider=&userId="
    // with cookies already set. Cookies are the source of truth; read them via
    // the authenticated user-info endpoint, then clean the URL.
    const params = new URLSearchParams(window.location.search);
    const isOAuthReturn =
      params.get("authStatus") === "success" &&
      !!params.get("provider") &&
      !!params.get("userId");

    if (isOAuthReturn) {
      const fetchedUser = await handleFetchUserInfo();
      handleSetAuthInfo({
        isAuthenticated: !!fetchedUser,
        user: fetchedUser,
      });
      window.history.replaceState({}, "", window.location.pathname);
      store.handleIsFetchingUserInfo(false);
      return fetchedUser ? "/dashboard" : "/login";
    }

    if (!storedAuthInfo.isAuthenticated || storedAuthInfo.user === null) {
      handleSetAuthInfo(getApplicationInitialState().auth);
      store.handleIsFetchingUserInfo(false);
      return null;
    }

    const fetchedUser = await handleFetchUserInfo();
    if (fetchedUser) {
      handleSetAuthInfo({
        isAuthenticated: true,
        user: fetchedUser,
      });
    } else {
      localStorage.setItem(APP_CONSTANTS.LOCAL_STORAGE.AUTHENTICATED, "false");
      localStorage.setItem(APP_CONSTANTS.LOCAL_STORAGE.USER, "null");
      handleSetAuthInfo(getApplicationInitialState().auth);
    }

    store.handleIsFetchingUserInfo(false);
    return null;
  };

  const logout = async (): Promise<void> => {
    try {
      await axios.post(END_POINTS.AUTH.LOGOUT);
    } catch (error) {
      getAxiosError(error);
    } finally {
      handleSetAuthInfo({ isAuthenticated: false, user: null });
      window.location.href = "/login";
    }
  };

  return {
    handleIsFetching,
    handleToggleThemeMode,
    handleSetAuthInfo,
    handleFetchUserInfo,
    handleInitialAuthentication,
    logout,
  };
};
