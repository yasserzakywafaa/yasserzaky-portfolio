import { Box, Button, Typography } from "@mui/material";

import Logo, { LogoComponentEnum } from "../../Logo";
import { PagesMatch } from "../ApplicationBar";
import SettingsMenuButton from "./SettingsMenuButton";
import { useDeviceSize } from "@yasserzakywafaa/client-core/web";

interface ApplicationBarDesktopViewParams {
  pagesMatch: PagesMatch;
  setIsInstallAppDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleOnMenuItemClick: (sectionId: string) => () => void;
}

const navLinks = [
  { id: "about", label: "About" },
  { id: "demoAi", label: "AI Demo" },
];

const ApplicationBarDesktopView = (props: ApplicationBarDesktopViewParams) => {
  const { handleOnMenuItemClick, setIsInstallAppDialogOpen } = props;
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
        <Logo component={LogoComponentEnum.ANCHOR} style={{ width: "22px" }} />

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
        <Button
          variant="contained"
          size="small"
          onClick={handleOnMenuItemClick("demoAi")}
        >
          AI Demo
        </Button>

        <SettingsMenuButton setIsInstallAppDialogOpen={setIsInstallAppDialogOpen} />
      </Box>
    </Box>
  );
};

export default ApplicationBarDesktopView;
