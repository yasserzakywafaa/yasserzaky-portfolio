"use client";

import { Box, ListItemIcon, Typography } from "@mui/material";
import { Dispatch, ReactNode, SetStateAction, useEffect, useState } from "react";
import {
  InstallMobileOutlined,
  ModeNightOutlined,
  RefreshOutlined,
  Settings,
  WbSunnyOutlined,
} from "@mui/icons-material";
import * as React from "react";

import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useDetectBrowserType } from "@yasserzakywafaa/client-core/web";

export interface SettingsMenuButtonProps {
  children?: ReactNode;
  setIsInstallAppDialogOpen: Dispatch<SetStateAction<boolean>>;
}

const SettingsMenuButton = (props: SettingsMenuButtonProps) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <Box
        id="settings-button"
        sx={{
          display: "flex",
          alignItems: "center",
          cursor: "pointer",
          color: "text.secondary",
        }}
      >
        <Settings fontSize="medium" />
        {props.children}
      </Box>
    );
  }

  return <SettingsMenuButtonContent {...props} />;
};

const SettingsMenuButtonContent = (props: SettingsMenuButtonProps) => {
  const {
    store: {
      state: { themeMode },
    },
    manager: { handleToggleThemeMode },
  } = useApplicationContext();
  const { isInStandaloneMode } = useDetectBrowserType();
  const [element, setElement] = React.useState<null | HTMLElement>(null);

  const isOpen = Boolean(element);

  const handleMenuButtonClick = (event: React.MouseEvent<HTMLElement>) => {
    setElement(event.currentTarget);
  };

  const handleCloseMenu = () => setElement(null);

  const handleOnInstallClick = () => {
    props.setIsInstallAppDialogOpen(true);
    handleCloseMenu();
  };

  const handleOnRefreshClick = () => {
    handleCloseMenu();
    window.location.reload();
  };

  const handleOnThemeClick = () => {
    handleToggleThemeMode();
    handleCloseMenu();
  };

  const menuItemHoverSx = {
    "&:hover": {
      "& .MuiTypography-root": {
        color: "text.primary",
      },
      "& .MuiSvgIcon-root": {
        color: "text.primary",
      },
    },
  };

  return (
    <>
      <Box
        id="settings-button"
        aria-haspopup="true"
        aria-expanded={isOpen ? "true" : undefined}
        aria-controls={isOpen ? "settings-menu" : undefined}
        sx={{
          display: "flex",
          alignItems: "center",
          cursor: "pointer",
          color: "text.secondary",
          "&:hover": { color: "text.primary" },
        }}
        onClick={handleMenuButtonClick}
      >
        <Settings fontSize="medium" />
        {props.children}
      </Box>

      <Menu
        open={isOpen}
        anchorEl={element}
        disableScrollLock
        id="settings-menu"
        slotProps={{
          list: {
            "aria-labelledby": "settings-button",
          },
        }}
        variant="menu"
        onClose={handleCloseMenu}
      >
        <MenuItem sx={menuItemHoverSx} onClick={handleOnThemeClick}>
          <ListItemIcon>
            {themeMode === "dark" ? (
              <WbSunnyOutlined fontSize="medium" sx={{ color: "text.secondary" }} />
            ) : (
              <ModeNightOutlined fontSize="medium" sx={{ color: "text.secondary" }} />
            )}
          </ListItemIcon>
          <Typography variant="body1">Theme</Typography>
        </MenuItem>

        {!isInStandaloneMode && (
          <MenuItem sx={menuItemHoverSx} onClick={handleOnInstallClick}>
            <ListItemIcon>
              <InstallMobileOutlined fontSize="medium" sx={{ color: "text.secondary" }} />
            </ListItemIcon>
            <Typography variant="body1">Install</Typography>
          </MenuItem>
        )}

        <MenuItem sx={menuItemHoverSx} onClick={handleOnRefreshClick}>
          <ListItemIcon>
            <RefreshOutlined fontSize="medium" sx={{ color: "text.secondary" }} />
          </ListItemIcon>
          <Typography variant="body1">Refresh App</Typography>
        </MenuItem>
      </Menu>
    </>
  );
};

export default SettingsMenuButton;
