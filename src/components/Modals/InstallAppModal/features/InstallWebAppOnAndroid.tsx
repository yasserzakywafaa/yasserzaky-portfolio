"use client";

import { Box, Button, Typography } from "@mui/material";
import { useEffect, useState } from "react";

type UserChoice = Promise<{
  outcome: "accepted" | "dismissed";
  platform: string;
}>;

const InstallWebAppOnAndroid: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const beforeInstallPromptHandler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", beforeInstallPromptHandler);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        beforeInstallPromptHandler,
      );
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const userChoice = (await deferredPrompt.userChoice) as UserChoice;
    const outcome = (await userChoice).outcome;

    if (outcome === "accepted") {
      console.log("User accepted the install prompt");
    }

    setDeferredPrompt(null);
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Typography variant="body1" sx={{ textAlign: "center", mb: 2 }}>
        Install this app on your device and enjoy the native application
        functionality
      </Typography>
      <Button variant="contained" color="primary" onClick={handleInstallClick}>
        Install App
      </Button>
    </Box>
  );
};

export default InstallWebAppOnAndroid;
