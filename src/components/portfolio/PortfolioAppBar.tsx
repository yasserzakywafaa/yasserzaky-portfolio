"use client";

import { AppBar, Box, Container, Toolbar, Typography } from "@mui/material";
import { scrollToTop } from "@yasserzakywafaa/client-core/web";

import Logo, { LogoComponentEnum } from "@/src/components/Logo";
import ToggleColorMode from "@/src/components/ToggleColorMode";
import { usePortfolioColorMode } from "./usePortfolioColorMode";

export interface PortfolioAppBarProps {
  name: string;
  navLinks: { id: string; label: string }[];
}

/**
 * Adapted from the boilerplate's ApplicationBar (sticky, blurred, hairline border, dense
 * Toolbar, Logo + text nav on the left, ToggleColorMode on the right). Auth/settings menus
 * are dropped; theme comes from MUI CSS variables instead of the auth store.
 */
const PortfolioAppBar = ({ name, navLinks }: PortfolioAppBarProps) => {
  const { mode, toggle } = usePortfolioColorMode();

  const go = (id: string) => () => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      component="header"
      sx={{
        top: 0,
        backgroundColor:
          "color-mix(in srgb, var(--mui-palette-background-default) 72%, transparent)",
        backgroundImage: "none",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid",
        borderColor: "divider",
        color: "text.primary",
      }}
    >
      <Container maxWidth={false} sx={{ maxWidth: 720 }}>
        <Toolbar
          variant="dense"
          disableGutters
          sx={{ justifyContent: "space-between", minHeight: { xs: 56, md: 60 } }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
            <Box
              component="button"
              type="button"
              onClick={() => scrollToTop()}
              aria-label={`${name}, back to top`}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.25,
                background: "none",
                border: 0,
                p: 0,
                color: "inherit",
                cursor: "pointer",
              }}
            >
              <Logo component={LogoComponentEnum.IMAGE} style={{ width: "18px" }} onClick={() => {}} />
              <Typography component="span" sx={{ fontWeight: 600, fontSize: "0.9375rem", letterSpacing: "-0.01em" }}>
                {name}
              </Typography>
            </Box>

            <Box component="nav" aria-label="Sections" sx={{ display: { xs: "none", md: "flex" }, gap: 0.5 }}>
              {navLinks.map((link) => (
                <Typography
                  key={link.id}
                  component="button"
                  type="button"
                  onClick={go(link.id)}
                  sx={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    px: 1,
                    py: 0.5,
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    color: "text.secondary",
                    transition: "color 120ms ease",
                    "&:hover": { color: "text.primary" },
                  }}
                >
                  {link.label}
                </Typography>
              ))}
            </Box>
          </Box>

          <ToggleColorMode mode={mode} toggleColorMode={toggle} />
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default PortfolioAppBar;
