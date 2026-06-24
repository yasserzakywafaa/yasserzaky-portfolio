import {
  AutoAwesome,
  HomeOutlined,
  InfoOutlined,
  MenuOutlined,
} from "@mui/icons-material";
import { Box, Button, Drawer, MenuItem, PaletteMode, Typography } from "@mui/material";

import Logo, { LogoComponentEnum } from "../../Logo";
import { PagesMatch } from "../ApplicationBar";
import ToggleColorMode from "../../ToggleColorMode";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";

interface ApplicationBarMobileViewParams {
  themeMode: PaletteMode;
  isDrawerOpen: boolean;
  pagesMatch: PagesMatch;
  handleToggleThemeMode: () => void;
  handleSetDrawer: (newState: boolean) => () => void;
  handleOnMenuItemClick: (sectionId: string) => () => void;
}

const ApplicationBarMobileView = (props: ApplicationBarMobileViewParams) => {
  const {
    themeMode,
    pagesMatch,
    isDrawerOpen,
    handleSetDrawer,
    handleOnMenuItemClick,
    handleToggleThemeMode,
  } = props;
  const { isDesktop } = useDeviceSize();

  if (isDesktop) return null;

  return (
    <Box
      display="flex"
      component="div"
      flexDirection="row"
      justifyContent="space-between"
      alignItems="center"
      width="100%"
    >
      <Logo
        component={LogoComponentEnum.ANCHOR}
        onClick={handleOnMenuItemClick("main")}
        style={{ width: "22px" }}
      />

      <Button
        variant="text"
        color="inherit"
        aria-label="menu"
        onClick={handleSetDrawer(true)}
        sx={{ minWidth: "30px", p: "4px" }}
      >
        <MenuOutlined fontSize="medium" />
      </Button>

      <Drawer
        anchor="right"
        open={isDrawerOpen}
        onClose={handleSetDrawer(false)}
      >
        <Box
          role="menu"
          sx={{
            p: 1,
            pt: 2,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flexGrow: 1,
            minWidth: "60dvw",
            backgroundColor: "background.paper",
          }}
        >
          <Box>
            <MenuItem
              className="menu-item"
              onClick={handleOnMenuItemClick("main")}
            >
              <HomeOutlined sx={{ mr: 2, color: "text.secondary" }} />
              <Typography
                variant="h4"
                color={pagesMatch.isMainPage ? "text.primary" : "text.secondary"}
              >
                Home
              </Typography>
            </MenuItem>

            <MenuItem
              className="menu-item"
              onClick={handleOnMenuItemClick("about")}
            >
              <InfoOutlined sx={{ mr: 2, color: "text.secondary" }} />
              <Typography variant="h4" color="text.secondary">
                About
              </Typography>
            </MenuItem>

            <MenuItem
              className="menu-item"
              onClick={handleOnMenuItemClick("demoAi")}
            >
              <AutoAwesome sx={{ mr: 2, color: "text.secondary" }} />
              <Typography variant="h4" color="text.secondary">
                AI Demo
              </Typography>
            </MenuItem>
          </Box>

          <MenuItem className="menu-item" onClick={handleToggleThemeMode}>
            <ToggleColorMode mode={themeMode} />
            <Typography variant="h4" color="text.secondary">
              Theme
            </Typography>
          </MenuItem>
        </Box>
      </Drawer>
    </Box>
  );
};

export default ApplicationBarMobileView;
