import AppContentClient from "@/src/lib/application/AppContentClient";
import AppContextProviders from "@/src/lib/application/AppContextProviders";
import LoaderSpinner from "@/src/components/Loader/LoaderSpinner";
import { LoaderVariantEnum } from "@/src/lib/application/shared/types";
import { Suspense } from "react";

/** Boilerplate shell (auth store, MUI theme from shared/themes, spinner, cookie banner). */
const BoilerplateLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      <meta name="theme-color" id="theme-color" content="#000000" />
      <AppContextProviders>
        <Suspense fallback={<LoaderSpinner variant={LoaderVariantEnum.Dots} />}>
          <AppContentClient>{children}</AppContentClient>
        </Suspense>
      </AppContextProviders>
    </>
  );
};

export default BoilerplateLayout;
