"use client";

import { Box, Container, Typography } from "@mui/material";
import { LockOutlined } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import PageContainer from "@/src/components/PageContainer/PageContainer";
import SocialAuth from "@/src/components/shared/SocialLogins/SocialAuth";
import { routes } from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";

const RegisterPage = () => {
  const router = useRouter();
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();

  useEffect(() => {
    if (auth?.user?._id) {
      router.replace(routes.dashboard.profile);
    }
  }, [auth, router]);

  if (auth?.user?._id) {
    return null;
  }

  return (
    <PageContainer>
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
          <LockOutlined color="primary" sx={{ m: 1 }} />
          <Typography component="h1" variant="h5">
            Create a new account
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            width: "100%",
            maxWidth: 360,
          }}
        >
          <SocialAuth authType="register" />
        </Box>
      </Container>
    </PageContainer>
  );
};

export default RegisterPage;
