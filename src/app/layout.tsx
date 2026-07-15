import AppContentClient from "@/src/lib/application/AppContentClient";
import AppContextProviders from "@/src/lib/application/AppContextProviders";
import LoaderSpinner from "@/src/components/Loader/LoaderSpinner";
import { LoaderVariantEnum } from "@/src/lib/application/shared/types";
import type { Metadata } from "next";
import Script from "next/script";
import { Suspense } from "react";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import { geistFont } from "@/src/lib/utils/fonts";

export const metadata: Metadata = {
  title: {
    default: "Next.js API Boilerplate",
    template: "%s | Next.js API Boilerplate",
  },
  description:
    "A neutral Next.js starter with MUI, server actions, and OpenRouter-powered AI requests.",
};

export interface RootLayoutProps {
  children: React.ReactNode;
}

const RootLayout = (props: Readonly<RootLayoutProps>) => {
  const { children } = props;
  const gaId = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID;
  const shouldLoadGa =
    process.env.NEXT_PUBLIC_ENV === "production" && Boolean(gaId);

  return (
    <html lang="en" dir="ltr">
      <head>
        <meta name="theme-color" id="theme-color" content="#000000" />
      </head>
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

        <AppRouterCacheProvider>
          <AppContextProviders>
            <Suspense fallback={<LoaderSpinner variant={LoaderVariantEnum.Dots} />}>
              <AppContentClient>{children}</AppContentClient>
            </Suspense>
          </AppContextProviders>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
};

export default RootLayout;
