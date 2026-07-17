"use client";

import { Box, Button, Link, Paper, Snackbar, Typography } from "@mui/material";
import { useEffect, useState } from "react";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import routes from "@/src/lib/application/routes";

const CookiePolicy = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hasConsent = localStorage.getItem(
      APP_CONSTANTS.LOCAL_STORAGE.COOKIE_CONSENT,
    );
    setIsVisible(!hasConsent);
  }, []);

  const handleAcknowledge = () => {
    localStorage.setItem(
      APP_CONSTANTS.LOCAL_STORAGE.COOKIE_CONSENT,
      "accepted",
    );
    setIsVisible(false);
  };

  return (
    <Snackbar
      open={isVisible}
      anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      sx={{ maxWidth: { xs: "100%", sm: 500 }, mb: { xs: 8, sm: 2 } }}
    >
      <Paper
        elevation={6}
        sx={{
          p: 2,
          overflow: "hidden",
          position: "relative",
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Box
          component="span"
          sx={{
            zIndex: 1,
            opacity: 0.25,
            top: "-2.5rem",
            right: "-5rem",
            fontSize: "11rem",
            position: "absolute",
            pointerEvents: "none",
          }}
        >
          🍪
        </Box>

        <Typography
          variant="body2"
          sx={{ position: "relative", zIndex: 2, color: "text.secondary" }}
        >
          By continuing to use this website, you agree to our use of cookies to
          improve your experience and analyze site traffic. See our{" "}
          <Link
            href={routes.privacyPolicy}
            underline="hover"
            sx={{ color: "primary.main" }}
          >
            Privacy Policy
          </Link>{" "}
          for more information.
        </Typography>

        <Box sx={{ mt: 2, position: "relative", zIndex: 2 }}>
          <Button
            variant="contained"
            color="primary"
            size="small"
            onClick={handleAcknowledge}
          >
            OK
          </Button>
        </Box>
      </Paper>
    </Snackbar>
  );
};

export default CookiePolicy;
