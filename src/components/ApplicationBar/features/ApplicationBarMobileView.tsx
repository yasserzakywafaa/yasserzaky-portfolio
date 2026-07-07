import {
  AutoAwesome,
  HomeOutlined,
  InfoOutlined,
  MenuOutlined,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Drawer,
  MenuItem,
  MenuList,
  PaletteMode,
  Typography,
} from "@mui/material";

import Logo, { LogoComponentEnum } from "../../Logo";
import { PagesMatch } from "../ApplicationBar";
import ToggleColorMode from "../../ToggleColorMode";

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

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        width: "100%",
        flex: 1,
        minWidth: 0,
      }}
    >
      <Logo
        component={LogoComponentEnum.ANCHOR}
        onClick={handleOnMenuItemClick("main")}
        style={{ width: "22px" }}
      />

      <Button
        variant="outlined"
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
          <MenuList disablePadding>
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
              <Typography variant="h4" sx={{ color: "text.secondary" }}>
                About
              </Typography>
            </MenuItem>

            <MenuItem
              className="menu-item"
              onClick={handleOnMenuItemClick("demoAi")}
            >
              <AutoAwesome sx={{ mr: 2, color: "text.secondary" }} />
              <Typography variant="h4" sx={{ color: "text.secondary" }}>
                AI Demo
              </Typography>
            </MenuItem>
          </MenuList>

          <MenuList disablePadding sx={{ mb: 1 }}>
            <MenuItem className="menu-item" onClick={handleToggleThemeMode}>
              <ToggleColorMode mode={themeMode} />
              <Typography variant="h4" sx={{ color: "text.secondary" }}>
                Theme
              </Typography>
            </MenuItem>
          </MenuList>
        </Box>
      </Drawer>
    </Box>
  );
};

export default ApplicationBarMobileView;
