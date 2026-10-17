import { createTheme } from "@mui/material/styles";

export const white = "#FFFFFF";
export const black = "#000000";

// Vercel-like grayscale tokens
export const darkBg = "#000000";
export const darkElevated = "#0a0a0a";
export const darkTextPrimary = "#ededed";
export const darkTextSecondary = "#a1a1a1";
export const darkBorder = "rgba(255, 255, 255, 0.14)";

export const lightBg = "#ffffff";
export const lightTextPrimary = "#171717";
export const lightTextSecondary = "#666666";
export const lightBorder = "#eaeaea";

// Accent reserved for links / focus rings only
export const accent = "#0070f3";

export const AvatarSquareStyle = {
  mr: 1,
  width: 20,
  height: 20,
  borderRadius: 1,
  // Monochrome dual outline (matches app B&W palette)
  boxShadow: `-1px -1px 0px ${darkTextSecondary}, 1px 1px 0px ${white}`,
};

export const dataGridStyle = () => ({
  border: "1px solid",
  borderColor: "divider",
  backgroundColor: "background.paper",
  "& .MuiDataGrid-cell": {
    borderBottomColor: "divider",
  },
  "& .MuiDataGrid-columnHeaders": {
    borderBottomColor: "divider",
    backgroundColor: "background.paper",
  },
  "& .MuiDataGrid-row:hover": {
    backgroundColor: "action.hover",
  },
  "& .MuiDataGrid-footerContainer": {
    borderTopColor: "divider",
  },
});

export const fontFamily =
  'var(--font-geist), system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export const baseTypography = {
  fontFamily,
  h1: {
    fontSize: "3rem",
    fontWeight: 600,
    lineHeight: 1.1,
    letterSpacing: "-0.04em",
  },
  h2: {
    fontSize: "2.25rem",
    fontWeight: 600,
    lineHeight: 1.15,
    letterSpacing: "-0.03em",
  },
  h3: {
    fontSize: "1.75rem",
    fontWeight: 600,
    lineHeight: 1.2,
    letterSpacing: "-0.02em",
  },
  h4: {
    fontSize: "1rem",
    fontWeight: 500,
    lineHeight: 1.4,
    letterSpacing: "-0.01em",
  },
  h5: {
    fontSize: "1.125rem",
    fontWeight: 500,
    lineHeight: 1.4,
  },
  h6: {
    fontSize: "1rem",
    fontWeight: 500,
  },
  body1: {
    fontSize: "0.9375rem",
    fontWeight: 400,
    lineHeight: 1.6,
  },
  body2: {
    fontSize: "0.875rem",
    fontWeight: 400,
    lineHeight: 1.6,
  },
  button: {
    textTransform: "none" as const,
    fontWeight: 500,
  },
  caption: {
    fontSize: "0.8125rem",
    fontWeight: 400,
  },
};

const baseTheme = createTheme({
  direction: "ltr",
  shape: {
    borderRadius: 6,
  },
  typography: baseTypography,
});

const buildComponents = (mode: "light" | "dark") => {
  const isDark = mode === "dark";
  const border = isDark ? darkBorder : lightBorder;
  const elevated = isDark ? darkElevated : lightBg;
  const actionBg = isDark ? white : black;
  const actionText = isDark ? black : white;

  return {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none" as const,
          borderRadius: 6,
          boxShadow: "none",
          fontWeight: 500,
          padding: "0.375rem 0.875rem",
          "&.Mui-disabled": {
            opacity: 0.5,
          },
        },
        contained: {
          backgroundColor: actionBg,
          color: actionText,
          border: `1px solid ${actionBg}`,
          "&:hover": {
            backgroundColor: isDark ? "#cccccc" : "#383838",
            boxShadow: "none",
          },
          "&.Mui-disabled": {
            backgroundColor: actionBg,
            color: actionText,
          },
        },
        outlined: {
          backgroundColor: "transparent",
          borderColor: border,
          color: isDark ? darkTextPrimary : lightTextPrimary,
          "&:hover": {
            backgroundColor: isDark
              ? "rgba(255, 255, 255, 0.06)"
              : "rgba(0, 0, 0, 0.04)",
            borderColor: isDark
              ? "rgba(255, 255, 255, 0.3)"
              : "rgba(0, 0, 0, 0.3)",
          },
        },
        text: {
          color: isDark ? darkTextSecondary : lightTextSecondary,
          "&:hover": {
            backgroundColor: isDark
              ? "rgba(255, 255, 255, 0.06)"
              : "rgba(0, 0, 0, 0.04)",
            color: isDark ? darkTextPrimary : lightTextPrimary,
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: elevated,
          backgroundImage: "none",
          border: `1px solid ${border}`,
          boxShadow: "none",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
        outlined: {
          borderColor: border,
          borderRadius: 10,
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: border,
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          border: `1px solid ${border}`,
          borderRadius: 8,
          backgroundColor: elevated,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 10,
          backgroundImage: "none",
          backgroundColor: elevated,
          border: `1px solid ${border}`,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 6,
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          borderRadius: 6,
        },
      },
    },
    MuiLink: {
      styleOverrides: {
        root: {
          color: isDark ? darkTextPrimary : lightTextPrimary,
          textDecorationColor: border,
          textUnderlineOffset: "0.2em",
          transition: "color 120ms ease",
          "&:hover": {
            color: accent,
          },
          "&:visited": {
            color: isDark ? darkTextPrimary : lightTextPrimary,
          },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          marginLeft: 0,
        },
      },
    },
    MuiSnackbar: {
      styleOverrides: {
        root: {
          ".MuiPaper-root": {
            border: `1px solid ${border}`,
          },
        },
      },
    },
  };
};

export const lightTheme = createTheme({
  ...baseTheme,
  palette: {
    mode: "light",
    primary: {
      main: black,
      contrastText: white,
    },
    secondary: {
      main: lightTextPrimary,
    },
    background: {
      default: lightBg,
      paper: lightBg,
    },
    text: {
      primary: lightTextPrimary,
      secondary: lightTextSecondary,
    },
    divider: lightBorder,
  },
  components: buildComponents("light"),
});

export const darkTheme = createTheme({
  ...baseTheme,
  palette: {
    mode: "dark",
    primary: {
      main: white,
      contrastText: black,
    },
    secondary: {
      main: darkTextPrimary,
    },
    background: {
      default: darkBg,
      paper: darkElevated,
    },
    text: {
      primary: darkTextPrimary,
      secondary: darkTextSecondary,
    },
    divider: darkBorder,
  },
  components: buildComponents("dark"),
});
