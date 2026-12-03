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
import SmartToyOutlined from "@mui/icons-material/SmartToyOutlined";
import NextLink from "next/link";
import { scrollToTop } from "@/src/lib/portfolio/scroll";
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
  /** On another page (e.g. /design) the Home item links here instead of scrolling to the top. */
  homeHref?: string;
}

const SECTIONS = [
  { id: "top", label: "Home", Icon: HomeOutlined },
  { id: "agents", label: "Agents", Icon: SmartToyOutlined },
  { id: "work", label: "Work", Icon: WorkOutline },
  { id: "projects", label: "Projects", Icon: AppsOutlined },
  { id: "design", label: "Design", Icon: PaletteOutlined },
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
 * Magic UI-style floating dock with outlined MUI icons. The theme toggle lives only in the top bar.
 */
const PortfolioDock = ({ github, linkedin, email, resume, sections, homeHref }: PortfolioDockProps) => {
  const items = SECTIONS.filter((s) => s.id === "top" || sections.includes(s.id));
  const [active, setActive] = useState<string>("top");
  // A string key so a new (but equal) `sections` array from the parent does not re-create the observer.
  const sectionKey = sections.join(",");

  useEffect(() => {
    const ids = ["top", ...sectionKey.split(",").filter(Boolean)];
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
  }, [sectionKey]);

  // Sections are real `#id` links (smooth scroll + scroll-margin come from CSS), so the URL is shareable.
  // Home scrolls up and drops the hash instead of adding "#top".
  const goHome = () => {
    scrollToTop();
    if (window.location.hash) history.pushState(null, "", window.location.pathname + window.location.search);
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
              : {
                  ...(id === "top" ? { onClick: goHome } : { href: `#${id}` }),
                  "aria-current": active === id ? ("true" as const) : undefined,
                })}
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
