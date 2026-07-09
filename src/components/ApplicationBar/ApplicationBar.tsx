import { AppBar, Container, Toolbar } from "@mui/material";
import { usePathname, useRouter } from "next/navigation";

import ApplicationBarDesktopView from "./features/ApplicationBarDesktopView";
import ApplicationBarMobileView from "./features/ApplicationBarMobileView";
import { routes } from "@/src/lib/application/routes";
import { trackEvent } from "@/src/lib/utils/ga4";
import { scrollToSection } from "@/src/lib/utils/scrollTo";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";
import { useState } from "react";

export interface PagesMatch {
  isMainPage: boolean;
}

const ApplicationBar = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { isDesktop } = useDeviceSize();

  const {
    store: {
      state: { themeMode },
    },
    manager: { handleToggleThemeMode },
  } = useApplicationContext();

  const pagesMatch: PagesMatch = {
    isMainPage: pathname === routes.main,
  };

  const handleSetDrawer = (isOpen: boolean) => () => {
    setIsDrawerOpen(isOpen);
  };

  const handleOnMenuItemClick = (sectionId: string) => () => {
    trackEvent("nav_click", {
      nav_item: sectionId,
      page_path: pathname,
    });

    switch (sectionId) {
      case "main":
        router.push(routes.main);
        break;

      case "about":
        router.push(routes.about);
        break;

      case "demoAi":
        router.push(routes.demoAi);
        break;

      default:
        scrollToSection(sectionId);
    }
    setIsDrawerOpen(false);
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        top: 0,
        backgroundColor:
          themeMode === "dark"
            ? "rgba(0, 0, 0, 0.6)"
            : "rgba(255, 255, 255, 0.7)",
        backgroundImage: "none",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid",
        borderColor: "divider",
        color: "text.primary",
      }}
    >
      <Container maxWidth="lg" className="application-bar-container">
        <Toolbar
          variant="dense"
          disableGutters
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            minHeight: { xs: 56, md: 64 },
          }}
        >
          {isDesktop ? (
            <ApplicationBarDesktopView
              themeMode={themeMode}
              pagesMatch={pagesMatch}
              handleToggleThemeMode={handleToggleThemeMode}
              handleOnMenuItemClick={handleOnMenuItemClick}
            />
          ) : (
            <ApplicationBarMobileView
              themeMode={themeMode}
              pagesMatch={pagesMatch}
              isDrawerOpen={isDrawerOpen}
              handleSetDrawer={handleSetDrawer}
              handleToggleThemeMode={handleToggleThemeMode}
              handleOnMenuItemClick={handleOnMenuItemClick}
            />
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default ApplicationBar;
