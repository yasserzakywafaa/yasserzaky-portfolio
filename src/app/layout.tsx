import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import { geistFont } from "@/src/lib/utils/fonts";
import { SITE } from "@/src/lib/portfolio/site";

const host = new URL(SITE.url).host;

// Titles/descriptions come from Notion in the portfolio page's generateMetadata; only site chrome here.
// Icons come from the file conventions (app/icon.svg, app/favicon.ico, app/apple-icon.png).
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: host, template: `%s · ${host}` },
  applicationName: host,
  formatDetection: { telephone: false },
  robots: SITE.indexable ? { index: true, follow: true } : { index: false, follow: false },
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
  const gaId = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID;
  const shouldLoadGa =
    process.env.NEXT_PUBLIC_ENV === "production" && Boolean(gaId);

  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body className={`${geistFont.variable} antialiased`}>
        {shouldLoadGa && gaId && (
          <>
            <Script id="ga4-datalayer" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                window.gtag = function(){window.dataLayer.push(arguments);};
              `}
            </Script>

            <Script
              id="ga4-script"
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            />

            <Script id="ga4-config" strategy="afterInteractive">
              {`
                window.gtag('js', new Date());
                window.gtag('config', '${gaId}');
              `}
            </Script>
          </>
        )}

        <AppRouterCacheProvider>{children}</AppRouterCacheProvider>
      </body>
    </html>
  );
};

export default RootLayout;
