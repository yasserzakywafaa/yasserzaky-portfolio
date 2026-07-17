import { Box, Button, Typography } from "@mui/material";
import {
  LockOpenOutlined,
  VpnKeyOutlined,
} from "@mui/icons-material";
import { useRouter } from "next/navigation";

import Logo, { LogoComponentEnum } from "../../Logo";
import { PagesMatch } from "../ApplicationBar";
import SettingsMenuButton from "./SettingsMenuButton";
import UserAccountMenuButton from "@/src/components/shared/UserAccountButton";
import type { AuthUser } from "@/src/lib/application/shared/authTypes";
import { routes } from "@/src/lib/application/routes";

interface ApplicationBarDesktopViewParams {
  auth: {
    isAuthenticated: boolean;
    user: AuthUser | null;
  };
  pagesMatch: PagesMatch;
  setIsInstallAppDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleOnMenuItemClick: (sectionId: string) => () => void;
}

const navLinks = [
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

const ApplicationBarDesktopView = (props: ApplicationBarDesktopViewParams) => {
  const { auth, handleOnMenuItemClick, setIsInstallAppDialogOpen } = props;
  const router = useRouter();

  return (
    <Box
      role="menu"
      sx={{
        display: { xs: "none", lg: "flex" },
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
        {auth.isAuthenticated && auth.user ? (
          <UserAccountMenuButton user={auth.user} />
        ) : (
          <>
            <Button
              variant="text"
              color="inherit"
              onClick={() => router.push(routes.auth.login)}
              sx={{ color: "text.secondary" }}
            >
              <VpnKeyOutlined fontSize="small" sx={{ mr: 0.5 }} />
              Login
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={() => router.push(routes.auth.register)}
            >
              <LockOpenOutlined fontSize="small" sx={{ mr: 0.5 }} />
              Register
            </Button>
          </>
        )}

        <SettingsMenuButton setIsInstallAppDialogOpen={setIsInstallAppDialogOpen} />
      </Box>
    </Box>
  );
};

export default ApplicationBarDesktopView;
