"use client";

import NextLink from "next/link";
import { AppBar, Box, Container, Toolbar, Typography } from "@mui/material";
import { scrollToTop } from "@yasserzakywafaa/client-core/web";

import ToggleColorMode from "@/src/components/ToggleColorMode";
import { usePortfolioColorMode } from "./usePortfolioColorMode";

export interface PortfolioNavLink {
  id: string;
  label: string;
  /** Link to another page (e.g. "/design", "/#work"); without it the item scrolls to `#id` on this page. */
  href?: string;
  /** Marks the link of the current page (aria-current). */
  current?: boolean;
}

export interface PortfolioAppBarProps {
  name: string;
  navLinks: PortfolioNavLink[];
  /** Where the name goes: top of this page (default) or another page, e.g. "/" from /design. */
  homeHref?: string;
  /** Content width to align with (px); the home page column is 720. */
  maxWidth?: number;
}

/**
 * Adapted from the boilerplate's ApplicationBar (sticky, blurred, hairline border, dense
 * Toolbar, name + text nav on the left (no logo mark), ToggleColorMode on the right). Auth/settings menus
 * are dropped; theme comes from MUI CSS variables instead of the auth store.
 */
const linkSx = {
  background: "none",
  border: "none",
  cursor: "pointer",
  px: 1,
  py: 0.5,
  fontSize: "0.875rem",
  fontWeight: 500,
  color: "text.secondary",
  textDecoration: "none",
  transition: "color 120ms ease",
  "&:hover": { color: "text.primary" },
  "&[aria-current='page']": { color: "text.primary", boxShadow: "inset 0 -2px 0 var(--mui-palette-primary-main)" },
} as const;

const PortfolioAppBar = ({ name, navLinks, homeHref, maxWidth = 720 }: PortfolioAppBarProps) => {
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
      <Container maxWidth={false} sx={{ maxWidth }}>
        <Toolbar
          variant="dense"
          disableGutters
          sx={{ justifyContent: "space-between", minHeight: { xs: 56, md: 60 } }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
            <Box
              {...(homeHref
                ? { component: NextLink, href: homeHref, "aria-label": `${name}, home` }
                : { component: "button", type: "button", onClick: () => scrollToTop(), "aria-label": `${name}, back to top` })}
              sx={{
                display: "flex",
                alignItems: "center",
                background: "none",
                border: 0,
                p: 0,
                color: "inherit",
                textDecoration: "none",
                cursor: "pointer",
              }}
            >
              <Typography component="span" sx={{ fontWeight: 600, fontSize: "0.9375rem", letterSpacing: "-0.01em" }}>
                {name}
              </Typography>
            </Box>

            <Box component="nav" aria-label="Sections" sx={{ display: { xs: "none", md: "flex" }, gap: 0.5 }}>
              {navLinks.map((link) =>
                link.href ? (
                  <Typography key={link.id} component={NextLink} href={link.href} aria-current={link.current ? "page" : undefined} sx={linkSx}>
                    {link.label}
                  </Typography>
                ) : (
                  <Typography key={link.id} component="button" type="button" onClick={go(link.id)} sx={linkSx}>
                    {link.label}
                  </Typography>
                ),
              )}
            </Box>
          </Box>

          <ToggleColorMode mode={mode} toggleColorMode={toggle} />
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default PortfolioAppBar;
