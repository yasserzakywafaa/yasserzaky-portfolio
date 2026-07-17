"use client";

import { Box, Card, CardContent, Chip, Grid, Typography } from "@mui/material";

import ProfileAvatar from "@/src/components/shared/ProfileAvatar";
import type { AuthUser } from "@/src/lib/application/shared/authTypes";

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

const UserInfoCard = ({ user }: { user: AuthUser | null }) => {
  if (!user) return null;

  const contact = user.email?.trim() || user.phoneNumber?.trim() || "—";

  return (
    <Card sx={{ height: "100%" }}>
      <CardContent>
        <Box
          sx={{
            display: "flex",
            gap: 3,
            justifyContent: "space-between",
            flexWrap: "wrap",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <ProfileAvatar user={user} avatarSize={{ width: 80, height: 80 }} />
            <Box>
              <Typography variant="h5" component="h2" gutterBottom>
                {user.name.givenName} {user.name.familyName}
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  gap: 1,
                  alignItems: "center",
                  mb: 1,
                }}
              >
                <Chip
                  label={
                    user.status.charAt(0).toUpperCase() + user.status.slice(1)
                  }
                  color={getStatusColor(user.status)}
                  size="small"
                />
                <Chip
                  label={
                    user.role.charAt(0).toUpperCase() + user.role.slice(1)
                  }
                  color="primary"
                  variant="outlined"
                  size="small"
                />
              </Box>
              <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                {contact}
              </Typography>
            </Box>
          </Box>

          <Grid container spacing={1}>
            <Grid container size={{ xs: 12 }} sx={{ gap: 2 }}>
              <Grid size={{ xs: 4, sm: 3 }}>
                <Typography variant="body2">User ID:</Typography>
              </Grid>
              <Grid size="auto">
                <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                  {user.userId}
                </Typography>
              </Grid>
            </Grid>

            <Grid container size={{ xs: 12 }} sx={{ gap: 2 }}>
              <Grid size={{ xs: 4, sm: 3 }}>
                <Typography variant="body2">Created:</Typography>
              </Grid>
              <Grid size="auto">
                <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleString()
                    : "—"}
                </Typography>
              </Grid>
            </Grid>

            <Grid container size={{ xs: 12 }} sx={{ gap: 2 }}>
              <Grid size={{ xs: 4, sm: 3 }}>
                <Typography variant="body2">Last Login:</Typography>
              </Grid>
              <Grid size="auto">
                <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                  {user.lastLogin
                    ? new Date(user.lastLogin).toLocaleString()
                    : "—"}
                </Typography>
              </Grid>
            </Grid>

            <Grid container size={{ xs: 12 }} sx={{ gap: 2 }}>
              <Grid size={{ xs: 4, sm: 3 }}>
                <Typography variant="body2">Subscription:</Typography>
              </Grid>
              <Grid size="auto">
                <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                  {user.subscription?.type || "N/A"}
                </Typography>
              </Grid>
            </Grid>
          </Grid>
        </Box>
      </CardContent>
    </Card>
  );
};

export default UserInfoCard;
