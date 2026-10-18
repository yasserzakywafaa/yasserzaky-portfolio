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

/**
 * Accent: the CV's yellow (#FDB94D, sampled from the Canva resume PDF's fill colour ops).
 * - `accentYellow` is used for filled surfaces in both themes (dark text on top) and as the
 *   dark-mode text/icon accent (12.2:1 on #000).
 * - `accentInk` is the same hue (HSL 37°) darkened for accent text/icons on light backgrounds
 *   (5.41:1 on #fff, 5.18:1 on #fafafa: WCAG AA for body text).
 */
export const accentYellow = "#FDB94D";
export const accentInk = "#975D02";
export const onAccent = "#171717"; // 10.4:1 on #FDB94D

/**
 * Pixel-art chrome tokens. Values live as CSS variables in (portfolio)/portfolio.css (they switch
 * with the .light/.dark class); components reference these names, never raw numbers.
 */
export const pixel = {
  /** Hard offset shadow, no blur: cards, images, dock. */
  shadow: "var(--pf-shadow)",
  /** Smaller hard shadow: pills, chips, small icons/logos. */
  shadowSm: "var(--pf-shadow-sm)",
  /** Hover state: grows the offset while the element nudges up-left. */
  shadowHover: "var(--pf-shadow-hover)",
  /** Crisp 1px outline colour for shadowed elements. */
  line: "var(--pf-line)",
  fill: "var(--pf-accent-fill)",
  onFill: "var(--pf-on-accent)",
} as const;

/** Shared hover for shadowed, interactive blocks (translate is dropped for reduced motion). */
export const pixelHover = {
  transition: "transform 120ms steps(2, end), box-shadow 120ms steps(2, end), border-color 120ms ease",
  "&:hover": { transform: "translate(-1px, -1px)", boxShadow: pixel.shadowHover },
  "@media (prefers-reduced-motion: reduce)": { transition: "none", "&:hover": { transform: "none" } },
} as const;

export const monoFamily =
  'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

/**
 * Portfolio theme = boilerplate tokens (Vercel-like grayscale, Geist typography)
 * + CV yellow accent + pixel-art chrome (0 radius everywhere, hard offset shadows), built with MUI CSS variables so light/dark is resolved before paint
 * (no client-only theme state, page stays a Server Component).
 */
export const portfolioTheme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  shape: { borderRadius: 0 },
  typography: {
    ...baseTypography,
    h1: { ...baseTypography.h1, fontSize: "clamp(2.25rem, 6vw, 3rem)" },
  },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: accentInk, light: accentYellow, dark: "#7A4B02", contrastText: white },
        secondary: { main: lightTextPrimary },
        background: { default: lightBg, paper: "#fafafa" },
        text: { primary: lightTextPrimary, secondary: lightTextSecondary },
        divider: lightBorder,
      },
    },
    dark: {
      palette: {
        primary: { main: accentYellow, light: accentYellow, dark: "#E0A23E", contrastText: black },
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
        root: {
          textTransform: "none",
          borderRadius: 0,
          boxShadow: "none",
          fontWeight: 500,
          variants: [
            {
              // Filled accent buttons: CV yellow with dark text in both themes, pixel border + shadow.
              props: { variant: "contained", color: "primary" },
              style: {
                backgroundColor: pixel.fill,
                color: pixel.onFill,
                border: `1px solid ${pixel.line}`,
                boxShadow: pixel.shadowSm,
                ...pixelHover,
                "&:hover": { ...pixelHover["&:hover"], backgroundColor: pixel.fill, boxShadow: pixel.shadow },
              },
            },
            {
              // Secondary (outlined) buttons: same pixel chrome on the page surface.
              props: { variant: "outlined" },
              style: {
                color: "var(--mui-palette-text-primary)",
                backgroundColor: "var(--mui-palette-background-paper)",
                border: `1px solid ${pixel.line}`,
                boxShadow: pixel.shadowSm,
                ...pixelHover,
                "&:hover": { ...pixelHover["&:hover"], backgroundColor: "var(--mui-palette-background-paper)", borderColor: pixel.line, boxShadow: pixel.shadow },
              },
            },
          ],
        },
      },
    },
    MuiIconButton: { styleOverrides: { root: { borderRadius: 0 } } },
    MuiTooltip: { styleOverrides: { tooltip: { borderRadius: 0 } } },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: 0 } } },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 0, fontWeight: 500 },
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
