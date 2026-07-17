"use client";

import { Box, Button, Container, Stack, Typography } from "@mui/material";

import Link from "next/link";
import PageContainer from "@/src/components/PageContainer/PageContainer";
import { routes } from "@/src/lib/application/routes";
import { trackEvent } from "@/src/lib/utils/ga4";

const MainPageContent = () => {
  return (
    <PageContainer>
      <Container
        sx={{
          pt: { xs: 10, md: 16 },
          pb: { xs: 6, md: 8 },
          maxWidth: "900px",
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="h1" color="primary" gutterBottom>
            Next.js API Boilerplate
          </Typography>

          <Typography
            variant="h5"
            sx={{
              color: "text.secondary",
              mb: 5,
              fontWeight: 400,
            }}
          >
            A Vercel-ready starter with App Router APIs, MongoDB, Google auth,
            and a dashboard — all in one deploy.
          </Typography>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{
              justifyContent: "center",
            }}
          >
            <Button
              component={Link}
              href={routes.auth.login}
              variant="contained"
              size="large"
              onClick={() =>
                trackEvent("cta_click", {
                  cta_name: "login",
                  page_path: "/",
                })
              }
            >
              Get started
            </Button>

            <Button
              component={Link}
              href={routes.about}
              variant="outlined"
              size="large"
              onClick={() =>
                trackEvent("cta_click", {
                  cta_name: "about",
                  page_path: "/",
                })
              }
            >
              About
            </Button>
          </Stack>
        </Box>
      </Container>
    </PageContainer>
  );
};

export default MainPageContent;
