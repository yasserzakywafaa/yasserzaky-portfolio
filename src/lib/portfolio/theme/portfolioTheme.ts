import { createTheme } from "@mui/material/styles";

import {
  baseTypography,
  black,
  darkBg,
  darkBorder,
  darkElevated,
  darkTextPrimary,
  darkTextSecondary,
  lightBg,
  lightBorder,
  lightTextPrimary,
  lightTextSecondary,
  white,
} from "@/src/lib/application/shared/themes";

/** Approved accent: "Atlantic teal" */
export const tealLight = "#0E7C86";
export const tealDark = "#3CC6CF";

export const monoFamily =
  'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

/**
 * Portfolio theme = boilerplate tokens (Vercel-like grayscale, Geist typography, 6px radius)
 * + teal accent, built with MUI CSS variables so light/dark is resolved before paint
 * (no client-only theme state, page stays a Server Component).
 */
export const portfolioTheme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  shape: { borderRadius: 6 },
  typography: {
    ...baseTypography,
    h1: { ...baseTypography.h1, fontSize: "clamp(2.25rem, 6vw, 3rem)" },
  },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: tealLight, contrastText: white },
        secondary: { main: lightTextPrimary },
        background: { default: lightBg, paper: "#fafafa" },
        text: { primary: lightTextPrimary, secondary: lightTextSecondary },
        divider: lightBorder,
      },
    },
    dark: {
      palette: {
        primary: { main: tealDark, contrastText: black },
        secondary: { main: darkTextPrimary },
        background: { default: darkBg, paper: darkElevated },
        text: { primary: darkTextPrimary, secondary: darkTextSecondary },
        divider: darkBorder,
      },
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: "none", borderRadius: 6, boxShadow: "none", fontWeight: 500 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 6, fontWeight: 500 },
        outlined: ({ theme }) => ({ borderColor: theme.vars.palette.divider }),
      },
    },
    MuiLink: {
      defaultProps: { underline: "hover" },
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.vars.palette.text.primary,
          textUnderlineOffset: "0.2em",
          transition: "color 120ms ease",
          "&:hover": { color: theme.vars.palette.primary.main },
        }),
      },
    },
    MuiDivider: {
      styleOverrides: { root: ({ theme }) => ({ borderColor: theme.vars.palette.divider }) },
    },
  },
});
