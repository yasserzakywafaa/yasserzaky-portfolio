const APP_CONSTANTS = {
  // Analytics
  GOOGLE_ANALYTICS_ID: process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID,

  // Environment
  ENV: process.env.NEXT_PUBLIC_ENV,
  IS_LOCAL: process.env.NEXT_PUBLIC_ENV === "local",
  IS_DEV: process.env.NEXT_PUBLIC_ENV === "development",
  IS_PROD: process.env.NEXT_PUBLIC_ENV === "production",

  // Storage keys
  LOCAL_STORAGE: {
    COOKIE_CONSENT: "COOKIE_CONSENT",
    AUTHENTICATED: "AUTHENTICATED",
    USER: "USER",
    TOKEN: "TOKEN",
  },

  DESIGN: {
    LOCAL_STORAGE_APP_THEME: "appTheme",
  },
  // Variables
  DEV_CLIENT_PORT: process.env.NEXT_PUBLIC_PORT,

  // Others
  APP_THEME_CLASS: {
    DARK: "dark",
    LIGHT: "light",
  },
  // App Main URL
  APP_URL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:1601",
};

export default APP_CONSTANTS;
