/** Base design tokens (Vercel-like grayscale + Geist type scale) that portfolioTheme.ts builds on. */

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
