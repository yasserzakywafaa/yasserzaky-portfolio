"use client";

import { Button } from "@mui/material";
import { Google as GoogleIcon } from "@mui/icons-material";

import END_POINTS from "@/src/lib/application/shared/endpoints";

interface GoogleAuthProps {
  authType?: "login" | "register";
  disabled?: boolean;
}

const GoogleAuth = ({
  authType = "login",
  disabled = false,
}: GoogleAuthProps) => {
  const isRegister = authType === "register";

  const handleGoogleLogin = () => {
    window.location.assign(END_POINTS.AUTH.GOOGLE);
  };

  return (
    <Button
      fullWidth
      variant="contained"
      onClick={handleGoogleLogin}
      disabled={disabled}
      sx={{
        display: "flex",
        justifyContent: "flex-start",
        textTransform: "none",
        gap: 2,
      }}
    >
      <GoogleIcon />
      {isRegister ? "Register with Google" : "Login with Google"}
    </Button>
  );
};

export default GoogleAuth;
