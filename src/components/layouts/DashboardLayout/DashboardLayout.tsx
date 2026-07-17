"use client";

import "./DashboardLayout.scss";

import {
  AdminPanelSettings,
  Dashboard as DashboardIcon,
  ExpandLess,
  ExpandMore,
  Menu as MenuIcon,
  People as PeopleIcon,
} from "@mui/icons-material";
import {
  AppBar,
  Box,
  Collapse,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
} from "@mui/material";
import { Fragment, useEffect, useState } from "react";
import Logo, { LogoComponentEnum } from "@/src/components/Logo";
import { usePathname, useRouter } from "next/navigation";

import { InstallAppModal } from "@/src/components/Modals/InstallAppModal/InstallAppModal";
import { Notification } from "@/src/components/Notification/Notification";
import SettingsMenuButton from "@/src/components/ApplicationBar/features/SettingsMenuButton";
import UserAccountMenuButton from "@/src/components/shared/UserAccountButton";
import { DashboardAdminUserProvider } from "@/src/app/features/Dashboard/Admin/DashboardAdminUser/store/Provider";
import DashboardBreadcrumbs from "./features/DashboardBreadcrumbs/DashboardBreadcrumbs";
import { hasAdminRights } from "@/src/lib/application/shared/authTypes";
import { routes } from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";

const DRAWER_WIDTH = 240;
const APP_BAR_HEIGHT = 64;

interface DashboardMenuItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  hide?: boolean;
  disabled?: boolean;
  adminOnly?: boolean;
  subItems?: DashboardMenuItem[];
}

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isInstallAppDialogOpen, setIsInstallAppDialogOpen] = useState(false);
  const [openMenuItem, setOpenMenuItem] = useState<string | null>(() => {
    const isOnAdminSubPage = pathname.includes(
      routes.dashboard.admin.users.base,
    );
    return isOnAdminSubPage ? routes.dashboard.admin.base : null;
  });

  const {
    store: { state },
  } = useApplicationContext();

  const user = state.auth.user;
  const isAdmin = hasAdminRights(user);

  useEffect(() => {
    if (pathname.includes(routes.dashboard.admin.users.base)) {
      setOpenMenuItem(routes.dashboard.admin.base);
    }
  }, [pathname]);

  const menuItems: DashboardMenuItem[] = [
    {
      label: "Overview",
      path: routes.dashboard.base,
      icon: <DashboardIcon />,
    },
    {
      label: "Admin",
      path: routes.dashboard.admin.base,
      icon: <AdminPanelSettings />,
      adminOnly: true,
      subItems: [
        {
          label: "Users",
          path: routes.dashboard.admin.users.base,
          icon: <PeopleIcon />,
        },
      ],
    },
  ];

  const handleDrawerToggle = () => {
    setMobileOpen((open) => !open);
  };

  const handleMenuItemClick = (item: DashboardMenuItem) => {
    if (item.subItems) {
      setOpenMenuItem((prev) => (prev === item.path ? null : item.path));
      return;
    }
    setMobileOpen(false);
    router.push(item.path);
  };

  const drawer = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      <Toolbar
        className="dashboard-sidebar-toolbar"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: 2,
          minHeight: `${APP_BAR_HEIGHT}px !important`,
        }}
      >
        <Logo
          component={LogoComponentEnum.ANCHOR}
          variant="small"
          style={{ width: 40, maxWidth: 40 }}
        />
      </Toolbar>

      <List sx={{ flexGrow: 1 }} disablePadding>
        {menuItems.map((item) => {
          if (item.hide || (item.adminOnly && !isAdmin)) {
            return null;
          }

          const isActive =
            item.path === routes.dashboard.base
              ? pathname === item.path
              : pathname.startsWith(item.path);
          const isExpanded = openMenuItem === item.path;

          return (
            <Fragment key={item.path}>
              <ListItem disablePadding>
                <ListItemButton
                  disabled={item.disabled}
                  selected={isActive}
                  onClick={() => handleMenuItemClick(item)}
                  sx={{
                    "&.Mui-selected": {
                      backgroundColor: "primary.main",
                      color: "primary.contrastText",
                      "&:hover": {
                        backgroundColor: "primary.dark",
                      },
                      "& .MuiListItemIcon-root": {
                        color: "primary.contrastText",
                      },
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: isActive ? "primary.contrastText" : "inherit",
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText primary={item.label} />
                  {item.subItems &&
                    (isExpanded ? <ExpandLess /> : <ExpandMore />)}
                </ListItemButton>
              </ListItem>

              {item.subItems && (
                <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                  <List component="div" dense>
                    {item.subItems.map((subItem) => (
                      <ListItem key={subItem.path} disablePadding>
                        <ListItemButton
                          disabled={subItem.disabled}
                          selected={pathname.includes(subItem.path)}
                          onClick={() => handleMenuItemClick(subItem)}
                          sx={{ pl: 4 }}
                        >
                          <ListItemIcon>{subItem.icon}</ListItemIcon>
                          <ListItemText primary={subItem.label} />
                        </ListItemButton>
                      </ListItem>
                    ))}
                  </List>
                </Collapse>
              )}
            </Fragment>
          );
        })}
      </List>

      <Box>
        <Divider orientation="horizontal" flexItem sx={{ my: 1, mx: "1rem" }} />
        <Box
          sx={{
            p: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            my: { xs: 3, sm: 2 },
          }}
        >
          {user && (
            <>
              <UserAccountMenuButton user={user} />
              <SettingsMenuButton
                setIsInstallAppDialogOpen={setIsInstallAppDialogOpen}
              />
            </>
          )}
        </Box>
      </Box>
    </Box>
  );

  return (
    <DashboardAdminUserProvider>
      <Box
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "background.default",
          zIndex: -2,
        }}
      />

      <Box sx={{ display: "flex", minHeight: "100vh", position: "relative" }}>
        <AppBar
          position="fixed"
          sx={{
            width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
            ml: { md: `${DRAWER_WIDTH}px` },
            backgroundColor: "background.default",
            color: "text.primary",
            boxShadow: "none",
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          <Toolbar>
            <Box sx={{ flexGrow: 1 }}>
              <DashboardBreadcrumbs />
            </Box>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ display: { md: "none" } }}
            >
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </AppBar>

        <Box
          component="nav"
          sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}
        >
          <Drawer
            anchor="right"
            open={mobileOpen}
            onClose={handleDrawerToggle}
            sx={{
              display: { xs: "block", md: "none" },
              "& .MuiDrawer-paper": {
                width: DRAWER_WIDTH,
              },
            }}
          >
            {drawer}
          </Drawer>

          <Drawer
            variant="permanent"
            open
            sx={{
              display: { xs: "none", md: "block" },
              "& .MuiDrawer-paper": {
                width: DRAWER_WIDTH,
                backgroundColor: "transparent",
                borderRight: 1,
                borderColor: "divider",
              },
            }}
          >
            {drawer}
          </Drawer>
        </Box>

        <Box
          className="dashboard-main"
          component="main"
          sx={{
            alignSelf: "end",
            flexGrow: 1,
            p: 3,
            width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
            mt: { xs: `${APP_BAR_HEIGHT}px`, md: `${APP_BAR_HEIGHT}px` },
            minHeight: `calc(100vh - ${APP_BAR_HEIGHT}px)`,
          }}
        >
          <Notification />
          {children}
        </Box>

        <InstallAppModal
          isInstallAppDialogOpen={isInstallAppDialogOpen}
          setIsInstallAppDialogOpen={setIsInstallAppDialogOpen}
        />
      </Box>
    </DashboardAdminUserProvider>
  );
};

export default DashboardLayout;
