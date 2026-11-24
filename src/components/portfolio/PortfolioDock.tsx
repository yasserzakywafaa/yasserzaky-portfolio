"use client";

import { Box, Divider, IconButton, Tooltip } from "@mui/material";
import HomeOutlined from "@mui/icons-material/HomeOutlined";
import WorkOutline from "@mui/icons-material/WorkOutlined";
import AppsOutlined from "@mui/icons-material/AppsOutlined";
import MailOutlined from "@mui/icons-material/MailOutlined";
import GitHub from "@mui/icons-material/GitHub";
import LinkedIn from "@mui/icons-material/LinkedIn";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import PaletteOutlined from "@mui/icons-material/PaletteOutlined";
import NextLink from "next/link";
import { scrollToSection, scrollToTop } from "@yasserzakywafaa/client-core/web";
import { useEffect, useState } from "react";

import { pixel } from "@/src/lib/portfolio/theme/portfolioTheme";

export interface PortfolioDockProps {
  github: string | null;
  linkedin: string | null;
  email: string | null;
  /** First resume PDF from Notion (proxied by /resume). */
  resume: { href: string; label: string } | null;
  /** Section ids present on the page (sections without Notion content are not rendered). */
  sections: string[];
  /** Link to the /design page (only when it has samples); `current` when the dock is on that page. */
  design?: { href: string; label: string; current?: boolean } | null;
  /** On another page (e.g. /design) the Home item links here instead of scrolling to the top. */
  homeHref?: string;
}

const SECTIONS = [
  { id: "top", label: "Home", Icon: HomeOutlined },
  { id: "work", label: "Work", Icon: WorkOutline },
  { id: "projects", label: "Projects", Icon: AppsOutlined },
] as const;

const itemSx = {
  width: { xs: 36, sm: 40 },
  height: { xs: 36, sm: 40 },
  borderRadius: 0,
  color: "text.secondary",
  transition: "transform 120ms steps(2, end), color 120ms ease, background-color 120ms ease",
  "&:hover": { color: "text.primary", transform: "translate(-1px, -1px)" },
  "@media (prefers-reduced-motion: reduce)": { "&:hover": { transform: "none" } },
} as const;

/**
 * Magic UI-style floating dock, built from the boilerplate's nav pieces: the same outlined MUI
 * icons as ApplicationBarMobileView's drawer, and `scrollToSection` from @yasserzakywafaa/client-core.
 * The theme toggle lives only in the top bar.
 */
const PortfolioDock = ({ github, linkedin, email, resume, sections, design, homeHref }: PortfolioDockProps) => {
  const items = SECTIONS.filter((s) => s.id === "top" || sections.includes(s.id));
  const [active, setActive] = useState<string>("top");

  useEffect(() => {
    const ids = ["top", ...sections];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.25, 0.5] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections.join(",")]);

  const onSection = (id: string) => () => {
    if (id === "top") scrollToTop();
    else scrollToSection(id, 72);
  };

  return (
    <Box
      component="nav"
      aria-label="Quick links"
      sx={{
        position: "fixed",
        left: "50%",
        bottom: "calc(16px + env(safe-area-inset-bottom))",
        transform: "translateX(-50%)",
        zIndex: (t) => t.zIndex.appBar,
        display: "flex",
        alignItems: "center",
        gap: 0.5,
        p: 0.75,
        border: "1px solid",
        borderColor: pixel.line,
        borderRadius: 0,
        backgroundColor: "color-mix(in srgb, var(--mui-palette-background-default) 80%, transparent)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        boxShadow: pixel.shadow,
      }}
    >
      {items.map(({ id, label, Icon }) => (
        <Tooltip key={id} title={label} placement="top">
          <IconButton
            aria-label={label}
            {...(id === "top" && homeHref
              ? { component: NextLink, href: homeHref }
              : { onClick: onSection(id), "aria-current": active === id ? ("true" as const) : undefined })}
            sx={{
              ...itemSx,
              ...(active === id && !(id === "top" && homeHref) && {
                color: pixel.onFill,
                backgroundColor: pixel.fill,
                boxShadow: pixel.shadowSm,
                "&:hover": { ...itemSx["&:hover"], color: pixel.onFill, backgroundColor: pixel.fill },
              }),
            }}
          >
            <Icon fontSize="small" />
          </IconButton>
        </Tooltip>
      ))}

      {design && (
        <Tooltip title={design.label} placement="top">
          <IconButton
            component={NextLink}
            href={design.href}
            aria-label={design.label}
            aria-current={design.current ? "page" : undefined}
            sx={{
              ...itemSx,
              ...(design.current && {
                color: pixel.onFill,
                backgroundColor: pixel.fill,
                boxShadow: pixel.shadowSm,
                "&:hover": { ...itemSx["&:hover"], color: pixel.onFill, backgroundColor: pixel.fill },
              }),
            }}
          >
            <PaletteOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
      )}

      <Divider orientation="vertical" flexItem sx={{ mx: 0.25, my: 0.75 }} />

      {resume && (
        <Tooltip title={resume.label} placement="top">
          <IconButton aria-label={resume.label} href={resume.href} target="_blank" rel="noopener" sx={{ ...itemSx, color: "primary.main" }}>
            <DescriptionOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {github && (
        <Tooltip title="GitHub" placement="top">
          <IconButton aria-label="GitHub" href={github} target="_blank" rel="noopener noreferrer" sx={itemSx}>
            <GitHub fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {linkedin && (
        <Tooltip title="LinkedIn" placement="top">
          <IconButton aria-label="LinkedIn" href={linkedin} target="_blank" rel="noopener noreferrer" sx={itemSx}>
            <LinkedIn fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {email && (
        <Tooltip title="Email" placement="top">
          <IconButton aria-label="Email" href={`mailto:${email}`} sx={itemSx}>
            <MailOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
};

export default PortfolioDock;
