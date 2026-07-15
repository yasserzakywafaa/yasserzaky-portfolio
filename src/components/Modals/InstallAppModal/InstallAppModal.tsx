"use client";

import { Box, Dialog, DialogContent } from "@mui/material";
import { useEffect, useState } from "react";

import InstallWebAppOnAndroid from "./features/InstallWebAppOnAndroid";
import InstallWebAppOnIos from "./features/InstallWebAppOnIos";
import InstallWebAppOnMacOs from "./features/InstallWebAppOnMacOs";
import InstallWebAppOnWindows from "./features/InstallWebAppOnWindows";
import { useDetectBrowserType } from "@yasserzakywafaa/client-core/web";

interface InstallAppModalProps {
  isInstallAppDialogOpen: boolean;
  setIsInstallAppDialogOpen: (isDialogOpen: boolean) => void;
}

export const InstallAppModal = (props: InstallAppModalProps) => {
  const { isInstallAppDialogOpen, setIsInstallAppDialogOpen } = props;
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <InstallAppModalContent
      isInstallAppDialogOpen={isInstallAppDialogOpen}
      setIsInstallAppDialogOpen={setIsInstallAppDialogOpen}
    />
  );
};

const InstallAppModalContent = (props: InstallAppModalProps) => {
  const { isInstallAppDialogOpen, setIsInstallAppDialogOpen } = props;
  const { isAndroid, isIos, isMacOs, isWindows } = useDetectBrowserType();

  const handleOnDialogClose = () => setIsInstallAppDialogOpen(false);

  return (
    <Box className="install-app-popup">
      <Dialog open={isInstallAppDialogOpen} onClose={handleOnDialogClose}>
        <DialogContent>
          {isAndroid && <InstallWebAppOnAndroid />}
          {isIos && <InstallWebAppOnIos />}
          {isMacOs && <InstallWebAppOnMacOs />}
          {isWindows && <InstallWebAppOnWindows />}
        </DialogContent>
      </Dialog>
    </Box>
  );
};
