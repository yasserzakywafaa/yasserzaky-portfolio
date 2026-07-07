import { Box, Button, PaletteMode, Typography } from "@mui/material";
import Logo, { LogoComponentEnum } from "../../Logo";

import { PagesMatch } from "../ApplicationBar";
import ToggleColorMode from "../../ToggleColorMode";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";

interface ApplicationBarDesktopViewParams {
  pagesMatch: PagesMatch;
  themeMode: PaletteMode;
  handleToggleThemeMode: () => void;
  handleOnMenuItemClick: (sectionId: string) => () => void;
}

const navLinks = [
  { id: "about", label: "About" },
  { id: "demoAi", label: "AI Demo" },
];

const ApplicationBarDesktopView = (props: ApplicationBarDesktopViewParams) => {
  const { handleOnMenuItemClick, handleToggleThemeMode } = props;
  const { isDesktop } = useDeviceSize();

  if (!isDesktop) return null;

  return (
    <Box
      role="menu"
      sx={{
        display: { xs: "none", md: "flex" },
        justifyContent: "space-between",
        alignItems: "center",
        width: "100%",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
        <Logo
          component={LogoComponentEnum.ANCHOR}
          style={{ width: "22px" }}
        />

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {navLinks.map((link) => (
            <Typography
              key={link.id}
              component="button"
              onClick={handleOnMenuItemClick(link.id)}
              sx={{
                background: "none",
                border: "none",
                cursor: "pointer",
                px: 1,
                py: 0.5,
                fontSize: "0.875rem",
                fontWeight: 500,
                color: "text.secondary",
                transition: "color 120ms ease",
                "&:hover": { color: "text.primary" },
              }}
            >
              {link.label}
            </Typography>
          ))}
        </Box>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <ToggleColorMode
          mode={props.themeMode}
          toggleColorMode={handleToggleThemeMode}
        />

        <Button
          variant="contained"
          size="small"
          onClick={handleOnMenuItemClick("demoAi")}
        >
          AI Demo
        </Button>
      </Box>
    </Box>
  );
};

export default ApplicationBarDesktopView;
