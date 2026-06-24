import AppContentClient from "@/src/lib/application/AppContentClient";
import AppContextProviders from "@/src/lib/application/AppContextProviders";
import LoaderSpinner from "@/src/components/Loader/LoaderSpinner";
import type { Metadata } from "next";
import { Suspense } from "react";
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

  return (
    <html lang="en" dir="ltr">
      <body className={`${geistFont.variable} antialiased`}>
        <AppContextProviders>
          <Suspense fallback={<LoaderSpinner />}>
            <AppContentClient>{children}</AppContentClient>
          </Suspense>
        </AppContextProviders>
      </body>
    </html>
  );
};

export default RootLayout;
