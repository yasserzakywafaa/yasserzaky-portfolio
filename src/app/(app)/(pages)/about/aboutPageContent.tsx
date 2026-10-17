"use client";

import { Container, Typography } from "@mui/material";

import PageContainer from "@/src/components/PageContainer/PageContainer";

const AboutPageContent = () => {
  return (
    <PageContainer className="about-page">
      <Container
        sx={{
          pt: { xs: 8, md: 12 },
          pb: { xs: 6, md: 8 },
          maxWidth: "900px",
        }}
      >
        <Typography
          variant="h2"
          component="h1"
          color="primary"
          gutterBottom
          sx={{ mb: 4 }}
        >
          About
        </Typography>

        <Typography variant="body1" sx={{
          color: "text.secondary"
        }}>
          This is a neutral Next.js starter built with the App Router, MUI, and
          SCSS. It ships with server actions and an OpenRouter-powered AI helper
          so you can call language models without standing up a separate backend
          service.
        </Typography>
      </Container>
    </PageContainer>
  );
};

export default AboutPageContent;
