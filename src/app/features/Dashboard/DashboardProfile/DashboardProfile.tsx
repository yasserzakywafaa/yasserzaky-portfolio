"use client";

import "./DashboardProfile.scss";

import {
  ArticleOutlined,
  DeleteOutlined,
  ModeNightOutlined,
  VisibilityOutlined,
  WbSunnyOutlined,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Container,
  Grid,
  Switch,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import ProfileAvatar from "@/src/components/shared/ProfileAvatar";
import { AvatarSquareStyle } from "@/src/lib/application/shared/themes";
import {
  hasAdminRights,
  type AuthUser,
} from "@/src/lib/application/shared/authTypes";
import { routes } from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import DeleteAccountDialog from "./features/DeleteAccountDialog";
import { useDashboardProfileContext } from "./store/Provider";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const APP_TITLE = "Next.js API Boilerplate";

const TabPanel = ({ children, value, index }: TabPanelProps) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`profile-tabpanel-${index}`}
      aria-labelledby={`profile-tab-${index}`}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "active":
      return "success";
    case "inactive":
      return "default";
    case "suspended":
      return "warning";
    case "banned":
      return "error";
    default:
      return "default";
  }
};

const calculateAccountAge = (createdAt?: string | Date) => {
  if (!createdAt) return 0;
  const createdDate = new Date(createdAt);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - createdDate.getTime());
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
};

const ContactField = ({ user }: { user: AuthUser }) => {
  const hasEmail = Boolean(user.email?.trim());
  const hasPhone = Boolean(user.phoneNumber?.trim());

  if (hasEmail && hasPhone) {
    return (
      <>
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="h6" className="text-underline">
            Email
          </Typography>
          <Typography
            component="a"
            href={`mailto:${user.email}`}
            sx={{ color: "text.secondary" }}
          >
            {user.email}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="h6" className="text-underline">
            Phone
          </Typography>
          <Typography
            component="a"
            href={`tel:${user.phoneNumber}`}
            sx={{ color: "text.secondary" }}
          >
            {user.phoneNumber}
          </Typography>
        </Grid>
      </>
    );
  }

  if (hasPhone) {
    return (
      <Grid size={{ xs: 12, md: 6 }}>
        <Typography variant="h6" className="text-underline">
          Phone
        </Typography>
        <Typography
          component="a"
          href={`tel:${user.phoneNumber}`}
          sx={{ color: "text.secondary" }}
        >
          {user.phoneNumber}
        </Typography>
      </Grid>
    );
  }

  return (
    <Grid size={{ xs: 12, md: 6 }}>
      <Typography variant="h6" className="text-underline">
        Email
      </Typography>
      <Typography
        component={hasEmail ? "a" : "span"}
        href={hasEmail ? `mailto:${user.email}` : undefined}
        sx={{ color: "text.secondary" }}
      >
        {hasEmail ? user.email : "—"}
      </Typography>
    </Grid>
  );
};

const DashboardProfile = () => {
  const router = useRouter();
  const { store } = useApplicationContext();
  const [activeTab, setActiveTab] = useState(0);
  const [isDeleteAccountDialogOpen, setIsDeleteAccountDialogOpen] =
    useState(false);

  const {
    store: {
      state: { isDeletingAccount, itemsCount },
    },
    manager: { setUp, handleUpdateUserInfo, handleDeleteAccount },
  } = useDashboardProfileContext();

  const { state } = store;
  const {
    auth,
    themeMode,
    auth: { isAuthenticated, user },
  } = state;

  useEffect(() => {
    void setUp();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isAuthenticated || !user) {
    return null;
  }

  const showDeleteAccount = !hasAdminRights(user);

  const handleOnDarkModeSwitchChange = async () => {
    await handleUpdateUserInfo({
      preferences: {
        ...user.preferences,
        theme: themeMode === "dark" ? "light" : "dark",
      },
    });
  };

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const headerContact = user.email?.trim() || user.phoneNumber?.trim() || "";
  const headerContactHref = user.email?.trim()
    ? `mailto:${user.email}`
    : user.phoneNumber?.trim()
      ? `tel:${user.phoneNumber}`
      : undefined;

  return (
    <Container
      className="my-profile-container"
      sx={{
        pt: 4,
        pb: 4,
      }}
    >
      <Box
        sx={{
          mb: 4,
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "center", md: "center" },
          gap: 3,
        }}
      >
        <ProfileAvatar
          user={auth.user as AuthUser}
          avatarSize={{ width: 120, height: 120 }}
        />
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: { xs: "center", md: "flex-start" },
            gap: 1,
          }}
        >
          <Typography variant="h4" component="h1" color="primary">
            Hi {user.name.givenName} 👋🏻
          </Typography>
          <Box
            sx={{
              display: "flex",
              gap: 1,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <Chip
              label={
                user.status.charAt(0).toUpperCase() + user.status.slice(1)
              }
              color={getStatusColor(user.status) as "success" | "default" | "warning" | "error"}
              size="small"
            />
            <Chip
              label={user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              color="primary"
              variant="outlined"
              size="small"
            />
          </Box>
          {headerContact && (
            <Typography
              component={headerContactHref ? "a" : "span"}
              href={headerContactHref}
              variant="body2"
              sx={{
                color: "text.secondary",
              }}
            >
              {headerContact}
            </Typography>
          )}
        </Box>
      </Box>

      <Box
        className="tabs-container"
        sx={{
          position: "sticky",
          top: { xs: "4.25rem", sm: "4.75rem" },
          zIndex: 1,
          backdropFilter: "blur(20px)",
          boxShadow: AvatarSquareStyle.boxShadow,
        }}
      >
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          aria-label="profile tabs"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab
            label="Profile"
            id="profile-tab-0"
            aria-controls="profile-tabpanel-0"
          />
        </Tabs>
      </Box>

      <TabPanel value={activeTab} index={0}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Card className="stat-card" elevation={3}>
              <CardContent>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    mb: 2,
                  }}
                >
                  <ArticleOutlined color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6">Your Data</Typography>
                </Box>
                <Typography variant="h4" color="primary">
                  {itemsCount}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: "text.secondary",
                  }}
                >
                  Items created
                </Typography>
              </CardContent>
              <CardActions>
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<VisibilityOutlined />}
                  onClick={() => router.push(routes.dashboard.base)}
                >
                  Go to Overview
                </Button>
              </CardActions>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 8 }}>
            <Card
              elevation={3}
              sx={{
                padding: 3,
                transition: "box-shadow 0.2s",
                "&:hover": {
                  boxShadow: 6,
                },
              }}
            >
              <Typography variant="h5" sx={{ mb: 2 }}>
                Profile Information
              </Typography>

              <Grid container spacing={2} sx={{ marginTop: 2 }}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="h6" className="text-underline">
                    Full Name
                  </Typography>
                  <Typography
                    component="span"
                    sx={{
                      color: "text.secondary",
                    }}
                  >
                    {`${user.name.givenName} ${user.name.familyName}`.trim()}
                  </Typography>
                </Grid>

                <ContactField user={user} />

                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="h6" className="text-underline">
                    Date joined
                  </Typography>
                  <Typography
                    component="span"
                    sx={{
                      color: "text.secondary",
                    }}
                  >
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleString("en-GB", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : "—"}
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="h6" className="text-underline">
                    Appearance
                  </Typography>
                  <Box
                    onClick={() => {
                      void handleOnDarkModeSwitchChange();
                    }}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      cursor: "pointer",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      <WbSunnyOutlined
                        fontSize="small"
                        color="secondary"
                        sx={{ mr: 1 }}
                      />
                      <Typography
                        variant="body2"
                        sx={{
                          color: "text.secondary",
                        }}
                      >
                        LIGHT
                      </Typography>
                    </Box>

                    <Switch
                      size="medium"
                      value="dark-mode"
                      checked={
                        (user.preferences?.theme || themeMode) === "dark"
                      }
                      onChange={undefined}
                    />

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          color: "text.secondary",
                        }}
                      >
                        DARK
                      </Typography>
                      <ModeNightOutlined
                        fontSize="small"
                        color="secondary"
                        sx={{ mr: 1 }}
                      />
                    </Box>
                  </Box>
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="h6" className="text-underline">
                    Account Age
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "text.secondary",
                    }}
                  >
                    {calculateAccountAge(user.createdAt)} days since joined{" "}
                    {APP_TITLE}
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography
                    variant="h6"
                    component="p"
                    className="text-underline"
                  >
                    Last Login
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "text.secondary",
                    }}
                  >
                    {user.lastLogin
                      ? new Date(user.lastLogin).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                        })
                      : "Never"}{" "}
                    at{" "}
                    {user.lastLogin
                      ? new Date(user.lastLogin).toLocaleTimeString("en-GB", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "—"}
                  </Typography>
                </Grid>
              </Grid>
            </Card>
          </Grid>

          {showDeleteAccount && (
            <Grid size={{ xs: 12 }}>
              <Card
                elevation={3}
                sx={{
                  padding: 3,
                  border: "1px solid",
                  borderColor: "error.main",
                }}
              >
                <Typography variant="h5" color="error" sx={{ mb: 1 }}>
                  Danger Zone
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: "text.secondary",
                    mb: 2,
                  }}
                >
                  Permanently delete your account and all associated data. This
                  action cannot be undone.
                </Typography>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<DeleteOutlined />}
                  onClick={() => setIsDeleteAccountDialogOpen(true)}
                >
                  Delete Account
                </Button>
              </Card>
            </Grid>
          )}
        </Grid>
      </TabPanel>

      <DeleteAccountDialog
        isOpen={isDeleteAccountDialogOpen}
        isDeleting={isDeletingAccount}
        impactItems={[
          `${itemsCount} item${itemsCount === 1 ? "" : "s"}`,
          "Profile and authentication data",
        ]}
        warningMessage="You will be signed out immediately after deletion."
        onClose={() => setIsDeleteAccountDialogOpen(false)}
        onConfirm={async (confirmationPhrase) => {
          const deleted = await handleDeleteAccount(confirmationPhrase);
          if (deleted) {
            setIsDeleteAccountDialogOpen(false);
            router.replace(routes.main);
          }
        }}
      />
    </Container>
  );
};

export default DashboardProfile;
