"use client";

import { Box, Card, CardContent, Grid, Typography } from "@mui/material";
import { People as PeopleIcon } from "@mui/icons-material";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { hasAdminRights } from "@/src/lib/application/shared/authTypes";
import { routes } from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useDashboardOverviewContext } from "./store/Provider";

const DashboardOverview = () => {
  const router = useRouter();
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();
  const {
    store: {
      state: { usersCount },
    },
    manager: { setUp },
  } = useDashboardOverviewContext();

  const user = auth.user;

  useEffect(() => {
    void setUp();
    // Match monorepo pages: run setup once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Box>
      <Typography variant="h4" component="h1" color="primary" gutterBottom>
        Welcome back
        {user ? `, ${user.name.givenName} ${user.name.familyName}` : ""}!
      </Typography>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        {hasAdminRights(user) && (
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Card
              onClick={() => router.push(routes.dashboard.admin.users.base)}
              sx={{ cursor: "pointer" }}
            >
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <PeopleIcon color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6">Total Users</Typography>
                </Box>
                <Typography variant="h4" color="primary">
                  {usersCount !== null ? usersCount : "--"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Registered accounts
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default DashboardOverview;
