import APP_CONSTANTS from "./app_constants";
import END_POINTS from "./endpoints";
import axios from "axios";
import routes from "../routes";
import { setupAuthAxios } from "@yasserzakywafaa/client-core/web";

const { AUTHENTICATED, USER, TOKEN } = APP_CONSTANTS.LOCAL_STORAGE;

setupAuthAxios({
  instance: axios,
  refreshUrl: END_POINTS.AUTH.REFRESH_TOKEN,
  logoutUrl: END_POINTS.AUTH.LOGOUT,
  loginUrl: routes.auth.login,
  storage: {
    clearAuth: () => {
      localStorage.setItem(AUTHENTICATED, "false");
      localStorage.setItem(USER, "null");
      localStorage.setItem(TOKEN, "null");
    },
  },
  preview: {
    secret: () => process.env.NEXT_PUBLIC_PREVIEW_SECRET as string | undefined,
  },
});

export default axios;
