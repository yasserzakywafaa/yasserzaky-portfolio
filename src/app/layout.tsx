import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { GoogleAnalytics } from "@next/third-parties/google";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import { geistFont } from "@/src/lib/utils/fonts";
import { SITE } from "@/src/lib/portfolio/site";
import { analyticsEnabled, GA_MEASUREMENT_ID, GOOGLE_SITE_VERIFICATION } from "@/src/lib/analytics/config";
import { consentDefaultScript } from "@/src/lib/analytics/consent";

const host = new URL(SITE.url).host;

// Titles/descriptions come from Notion in the portfolio page's generateMetadata; only site chrome here.
// Icons come from the file conventions (app/icon.svg, app/favicon.ico, app/apple-icon.png).
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: host, template: `%s · ${host}` },
  applicationName: host,
  formatDetection: { telephone: false },
  robots: SITE.indexable ? { index: true, follow: true } : { index: false, follow: false },
  // Google Search Console ownership (HTML-tag method); omitted when the env var is unset.
  ...(GOOGLE_SITE_VERIFICATION ? { verification: { google: GOOGLE_SITE_VERIFICATION } } : {}),
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: SITE.themeColor.light },
    { media: "(prefers-color-scheme: dark)", color: SITE.themeColor.dark },
  ],
};

export interface RootLayoutProps {
  children: React.ReactNode;
}

/**
 * Root layout stays thin so the portfolio route group can render fully on the server.
 * The boilerplate's client providers (auth store, spinner, cookie banner) now live in
 * `(app)/layout.tsx` and only wrap the boilerplate routes.
 */
const RootLayout = (props: Readonly<RootLayoutProps>) => {
  const { children } = props;

  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body className={`${geistFont.variable} antialiased`}>
        {analyticsEnabled && (
          // Consent Mode defaults must exist before gtag.js runs.
          <Script id="ga-consent-default" strategy="beforeInteractive">
            {consentDefaultScript}
          </Script>
        )}
        <AppRouterCacheProvider>{children}</AppRouterCacheProvider>
      </body>
      {/* Next's official GA4 loader (after hydration). Page views on client navigations come from GA4's
          enhanced measurement (browser history changes), so no manual page_view events are sent. */}
      {analyticsEnabled && GA_MEASUREMENT_ID && <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />}
    </html>
  );
};

export default RootLayout;
