"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Box,
  Divider,
  ListItemIcon,
  Typography,
  Avatar,
  Menu,
  MenuItem,
} from "@mui/material";
import {
  Dashboard as DashboardIcon,
  LogoutOutlined,
  PersonOutlined,
} from "@mui/icons-material";

import type { AuthUser } from "@/src/lib/application/shared/authTypes";
import { routes } from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";

interface UserAccountMenuButtonProps {
  user: AuthUser;
}

const UserAccountMenuButton = ({ user }: UserAccountMenuButtonProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const {
    manager: { logout },
  } = useApplicationContext();
  const [element, setElement] = React.useState<null | HTMLElement>(null);

  const isDashboardPage = pathname.includes(routes.dashboard.base);
  const isOpen = Boolean(element);
  const userFullName = `${user.name.givenName} ${user.name.familyName.charAt(0)}.`;

  const handleCloseMenu = () => setElement(null);

  return (
    <>
      <Box
        id="user-account-button"
        aria-haspopup="true"
        aria-expanded={isOpen ? "true" : undefined}
        aria-controls={isOpen ? "user-account-menu" : undefined}
        sx={{
          display: "flex",
          alignItems: "center",
          cursor: "pointer",
          minWidth: 0,
        }}
        onClick={(event) => setElement(event.currentTarget)}
      >
        <Avatar
          variant="square"
          alt={userFullName}
          src={user.picture || undefined}
          sx={{ width: 25, height: 25, borderRadius: 0.5 }}
        >
          {user.name.givenName?.charAt(0)}
          {user.name.familyName?.charAt(0)}
        </Avatar>

        <Typography
          variant="body1"
          sx={{
            ml: 1,
            maxWidth: 100,
            overflow: "hidden",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
          }}
        >
          {userFullName}
        </Typography>
      </Box>

      <Menu
        open={isOpen}
        anchorEl={element}
        disableScrollLock
        id="user-account-menu"
        slotProps={{
          list: { "aria-labelledby": "user-account-button" },
        }}
        variant="menu"
        onClose={handleCloseMenu}
      >
        <MenuItem
          onClick={() => {
            router.push(routes.dashboard.profile);
            handleCloseMenu();
          }}
        >
          <ListItemIcon>
            <PersonOutlined fontSize="medium" color="secondary" sx={{ mr: 1 }} />
          </ListItemIcon>
          <Typography variant="body1">Profile</Typography>
        </MenuItem>

        {!isDashboardPage && (
          <>
            <Divider />
            <MenuItem
              onClick={() => {
                router.push(routes.dashboard.base);
                handleCloseMenu();
              }}
            >
              <ListItemIcon>
                <DashboardIcon fontSize="medium" color="secondary" sx={{ mr: 1 }} />
              </ListItemIcon>
              <Typography variant="body1">Dashboard</Typography>
            </MenuItem>
          </>
        )}

        <Divider />
        <MenuItem
          onClick={() => {
            handleCloseMenu();
            void logout();
          }}
        >
          <ListItemIcon>
            <LogoutOutlined fontSize="medium" color="error" sx={{ mr: 1 }} />
          </ListItemIcon>
          <Typography variant="body1" color="error">
            Logout
          </Typography>
        </MenuItem>
      </Menu>
    </>
  );
};

export default UserAccountMenuButton;
