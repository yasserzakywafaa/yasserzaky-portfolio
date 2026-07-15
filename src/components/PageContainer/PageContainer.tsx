"use client";

import "./PageContainer.scss";

import { CSSProperties, useEffect, useState } from "react";
import { Container, ContainerTypeMap } from "@mui/material";
import { black, white } from "@/src/lib/application/shared/themes";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import ApplicationBar from "../ApplicationBar/ApplicationBar";
import Footer from "../Footer/Footer";
import LoaderSpinner from "../Loader/LoaderSpinner";
import { Notification } from "../Notification/Notification";
import { OverridableComponent } from "@mui/material/OverridableComponent";
import ScrollToTopButton from "../BackToTopButton/BackToTopButton";
import classNames from "classnames";
import { scrollToTop } from "@yasserzakywafaa/client-core/web";
import { useApplicationContext } from "@/src/lib/application/store/Provider";

export interface PageProps {
  id?: string;
  className?: string;
  isLoading?: boolean;
  style?: CSSProperties;
  children?: React.ReactNode;
  hasNavbar?: boolean;
  containerProps?: OverridableComponent<ContainerTypeMap<{}, "div">>;
}

const PageContainer = (params: PageProps) => {
  const {
    id,
    style,
    children,
    isLoading,
    className = "",
    containerProps = {},
    hasNavbar = true,
  } = params;
  const {
    store: {
      state: { isFetching, themeMode },
    },
  } = useApplicationContext();
  const [currentHash, setCurrentHash] = useState<string>("");

  const isPageLoading = isLoading || isFetching;
  const pageClassNames = classNames({
    container: true,
    "app-main-content": true,
    [className]: className,
  });

  useEffect(() => {
    // Update page color
    localStorage.setItem(
      APP_CONSTANTS.DESIGN.LOCAL_STORAGE_APP_THEME,
      themeMode,
    );
    const themeColorMetaTag = document.getElementById("theme-color");
    themeColorMetaTag &&
      themeColorMetaTag.setAttribute(
        "content",
        themeMode === "dark" ? black : white,
      );

    if (!window.location.hash) scrollToTop();

    return () => {};
  }, []);

  useEffect(() => {
    const updateCurrentHash = () => {
      setCurrentHash(window.location.hash);
    };
    updateCurrentHash();

    // Listen for hash changes
    window.addEventListener("hashchange", updateCurrentHash, false);

    // Cleanup listener on component unmount
    return () => {
      window.removeEventListener("hashchange", updateCurrentHash, false);
    };
  }, []);

  // Effect to scroll to the element when currentHash (derived from window.location.hash) changes
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (currentHash) {
      // currentHash is a state variable, safe for SSR
      const id = currentHash.replace("#", "");
      timer = setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
      return () => clearTimeout(timer);
    }

    return () => clearTimeout(timer);
  }, [currentHash]);

  useEffect(() => {
    // Prevent scrolling while page is loading
    const htmlNode = document.getElementsByTagName("html")[0];
    if (htmlNode) {
      if (isPageLoading) htmlNode.style.overflow = "hidden";
      else htmlNode.removeAttribute("style");
    }
  }, [isPageLoading]);

  return (
    <>
      {hasNavbar && <ApplicationBar />}

      <Container
        id={id}
        style={style}
        className={pageClassNames}
        {...containerProps}
      >
        <Notification />

        <ScrollToTopButton />

        <>{children}</>

        {isPageLoading && <LoaderSpinner />}

        <Footer />
      </Container>
    </>
  );
};

export default PageContainer;
