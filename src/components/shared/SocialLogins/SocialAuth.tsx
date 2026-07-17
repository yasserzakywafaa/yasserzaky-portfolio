"use client";

import { Box } from "@mui/material";

import GoogleAuth from "./GoogleAuth";
import PhoneAuth from "./PhoneAuth";

interface SocialAuthProps {
  authType?: "login" | "register";
}

const SocialAuth = ({ authType = "login" }: SocialAuthProps) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      <GoogleAuth authType={authType} />
      <PhoneAuth authType={authType} />
    </Box>
  );
};

export default SocialAuth;
