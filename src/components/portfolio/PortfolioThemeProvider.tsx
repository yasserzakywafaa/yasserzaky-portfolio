"use client";

import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";

import { portfolioTheme } from "@/src/lib/portfolio/theme/portfolioTheme";

export const PORTFOLIO_THEME_STORAGE_KEY = "portfolioTheme";

const PortfolioThemeProvider = ({ children }: { children: React.ReactNode }) => (
  <ThemeProvider
    theme={portfolioTheme}
    defaultMode="system"
    modeStorageKey={PORTFOLIO_THEME_STORAGE_KEY}
    disableTransitionOnChange
  >
    <CssBaseline enableColorScheme />
    {children}
  </ThemeProvider>
);

export default PortfolioThemeProvider;
