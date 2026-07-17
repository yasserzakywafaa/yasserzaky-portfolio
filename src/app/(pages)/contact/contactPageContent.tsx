"use client";

import { Container, Grid, Typography } from "@mui/material";

import PageContainer from "@/src/components/PageContainer/PageContainer";
import ContactForm from "@/src/app/features/Contact/ContactForm";
import ContactMap from "@/src/app/features/Contact/ContactMap";
import { ContactContextProvider, useContactContext } from "@/src/app/features/Contact/store/Provider";

const ContactContent = () => {
  const {
    store: {
      state: { isFetching },
    },
  } = useContactContext();

  return (
    <PageContainer className="contact-page" isLoading={isFetching}>
      <Container sx={{ pt: 4, pb: 4 }}>
        <Typography variant="h4" component="h1" color="primary" gutterBottom>
          Contact Us
        </Typography>

        <Grid container spacing={5}>
          <Grid size={{ xs: 12, md: 6 }}>
            <ContactForm />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <ContactMap />
          </Grid>
        </Grid>
      </Container>
    </PageContainer>
  );
};

const ContactPageContent = () => {
  return (
    <ContactContextProvider>
      <ContactContent />
    </ContactContextProvider>
  );
};

export default ContactPageContent;
