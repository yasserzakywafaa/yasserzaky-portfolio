import "./portfolio.css";

import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";

import ThemeColorSync from "@/src/components/portfolio/ThemeColorSync";
import AnalyticsConsent from "@/src/components/portfolio/AnalyticsConsent";
import { analyticsEnabled } from "@/src/lib/analytics/config";
import PortfolioThemeProvider, {
  PORTFOLIO_THEME_STORAGE_KEY,
} from "@/src/components/portfolio/PortfolioThemeProvider";

/**
 * Portfolio shell: no auth store, no spinner, no client-only gate, so pages here are
 * fully server-rendered. Theme is resolved by a blocking inline script before paint.
 */
const PortfolioLayout = ({ children }: { children: React.ReactNode }) => (
  <>
    <InitColorSchemeScript
      attribute="class"
      defaultMode="dark"
      modeStorageKey={PORTFOLIO_THEME_STORAGE_KEY}
    />
    <ThemeColorSync />
    <PortfolioThemeProvider>
      {children}
      {analyticsEnabled && <AnalyticsConsent />}
    </PortfolioThemeProvider>
  </>
);

export default PortfolioLayout;
