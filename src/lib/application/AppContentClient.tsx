"use client";

import "./App.scss";

import { darkTheme, lightTheme } from "./shared/themes";
import { useEffect, useState } from "react";

import { CssBaseline } from "@mui/material";
import LoaderSpinner from "@/src/components/Loader/LoaderSpinner";
import { ThemeProvider } from "@emotion/react";
import { useApplicationContext } from "./store/Provider";

interface ClientSideWrapperProps {
  children: React.ReactNode;
}

const ClientSideWrapper = ({ children }: ClientSideWrapperProps) => {
  const {
    store: { state },
  } = useApplicationContext();

  const [isClientSide, setIsClientSide] = useState(false);
  const [isInitialFetchComplete, setIsInitialFetchComplete] = useState(false);

  const handleUpdates = async () => {
    setIsInitialFetchComplete(true);
  };

  useEffect(() => {
    setIsClientSide(true);
    handleUpdates();
  }, []);

  const activeTheme = state.themeMode === "light" ? lightTheme : darkTheme;

  return (
    <ThemeProvider theme={activeTheme}>
      <CssBaseline />
      {/* Always render children for SEO, but show loading state on client */}
      {!isClientSide || isInitialFetchComplete ? children : <LoaderSpinner />}
    </ThemeProvider>
  );
};

export default ClientSideWrapper;
