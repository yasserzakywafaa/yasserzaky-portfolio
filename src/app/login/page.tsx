"use client";

import { Alert, Box, Container, Typography } from "@mui/material";
import { LockOpenOutlined } from "@mui/icons-material";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

import PageContainer from "@/src/components/PageContainer/PageContainer";
import SocialAuth from "@/src/components/shared/SocialLogins/SocialAuth";
import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { routes } from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";

const LoginContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();

  useEffect(() => {
    const isAuthenticated = localStorage.getItem(
      APP_CONSTANTS.LOCAL_STORAGE.AUTHENTICATED,
    );
    const hasUserInStorage = localStorage.getItem(
      APP_CONSTANTS.LOCAL_STORAGE.USER,
    );

    if (
      isAuthenticated === "true" &&
      hasUserInStorage !== "null" &&
      auth?.user?._id
    ) {
      router.replace(routes.dashboard.profile);
    }
  }, [auth, router]);

  const isAuthenticated = localStorage.getItem(
    APP_CONSTANTS.LOCAL_STORAGE.AUTHENTICATED,
  );
  const hasUserInStorage = localStorage.getItem(
    APP_CONSTANTS.LOCAL_STORAGE.USER,
  );

  if (
    isAuthenticated === "true" &&
    hasUserInStorage !== "null" &&
    auth?.user?._id
  ) {
    return null;
  }

  return (
    <Container
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "50vh",
        gap: { xs: 4, sm: 6 },
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <LockOpenOutlined color="primary" sx={{ m: 1 }} />
        <Typography component="h1" variant="h5">
          Login to your account
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ width: "100%", maxWidth: 360 }}>
          Google sign-in failed. Please try again.
        </Alert>
      )}

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          width: "100%",
          maxWidth: 360,
        }}
      >
        <SocialAuth authType="login" />
      </Box>
    </Container>
  );
};

export default function LoginPage() {
  return (
    <PageContainer>
      <Suspense fallback={null}>
        <LoginContent />
      </Suspense>
    </PageContainer>
  );
}
