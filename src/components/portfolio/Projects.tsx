import { Box, Link, Typography } from "@mui/material";

import type { ProjectItem } from "@/src/lib/portfolio/resume/types";
import CardCarousel from "./CardCarousel";
import LogoTile from "./LogoTile";
import Section from "./Section";
import TechChips from "./TechChips";
import { hostOf } from "./format";
import { pixel, pixelHover } from "@/src/lib/portfolio/theme/portfolioTheme";

/** Card chrome shared by both sizes: one stretched link makes the whole card clickable. */
const cardSx = {
  position: "relative",
  display: "flex",
  border: "1px solid",
  borderColor: pixel.line,
  borderRadius: 0,
  bgcolor: "background.paper",
  boxShadow: pixel.shadow,
  ...pixelHover,
  "&:has(a:focus-visible)": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: "4px" },
  "& a:focus-visible": { outline: "none" },
} as const;

const stretched = { "&::after": { content: '""', position: "absolute", inset: 0 } } as const;

/**
 * Screen-reader-only text. Sizes must be explicit px strings: in MUI `sx`, numeric
 * width/height <= 1 mean a fraction of the parent (width: 1 === "100%"), which made each
 * hidden span as wide as the card and pushed the page into horizontal scroll on mobile.
 */
const srOnly = {
  position: "absolute",
  width: "1px",
  height: "1px",
  padding: 0,
  margin: "-1px",
  border: 0,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
} as const;

const Title = ({ p, size }: { p: ProjectItem; size: string }) => (
  <Typography component="h3" sx={{ fontWeight: 600, fontSize: size, lineHeight: 1.3, minWidth: 0 }}>
    {p.url ? (
      <Link href={p.url} target="_blank" rel="noopener noreferrer" underline="none" color="text.primary" sx={stretched}>
        {p.name}
        <Box component="span" sx={srOnly}>
          {" "}
          (opens in a new tab)
        </Box>
      </Link>
    ) : (
      p.name
    )}
  </Typography>
);

const Host = ({ url }: { url: string | null }) => {
  const host = hostOf(url);
  return host ? (
    <Typography aria-hidden sx={{ fontSize: "0.7rem", color: "text.secondary", whiteSpace: "nowrap", flex: "none" }}>
      {host} ↗
    </Typography>
  ) : null;
};

const clamp = (lines: number) =>
  ({ display: "-webkit-box", WebkitLineClamp: lines, WebkitBoxOrient: "vertical", overflow: "hidden" }) as const;

/** Large card: logo on top, then the details; fills its carousel cell (equal heights per row). */
const FeaturedCard = ({ p }: { p: ProjectItem }) => (
  <Box
    component="article"
    sx={{ ...cardSx, flexDirection: "column", gap: 1.5, p: { xs: 2, sm: 2.5 }, height: "100%", boxSizing: "border-box" }}
  >
    <LogoTile logo={p.icon} width={132} height={88} />
    <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 0.75, width: "100%" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 1 }}>
        <Title p={p} size="1.125rem" />
        <Host url={p.url} />
      </Box>
      {p.role && <Typography sx={{ fontSize: "0.8125rem", color: "primary.main", fontWeight: 500 }}>{p.role}</Typography>}
      {p.description && (
        <Typography dir="auto" sx={{ fontSize: "0.875rem", color: "text.secondary", lineHeight: 1.6, ...clamp(3) }}>{p.description}</Typography>
      )}
      {p.tech.length > 0 && (
        <Box sx={{ mt: "auto", pt: 0.5 }}>
          <TechChips items={p.tech} max={4} />
        </Box>
      )}
    </Box>
  </Box>
);

const CompactCard = ({ p }: { p: ProjectItem }) => (
  <Box component="article" sx={{ ...cardSx, flexDirection: "column", gap: 1, p: 1.75, height: "100%", boxSizing: "border-box" }}>
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
      <LogoTile logo={p.icon} width={54} height={36} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Title p={p} size="0.9375rem" />
        {p.role && (
          <Typography sx={{ fontSize: "0.72rem", color: "primary.main", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {p.role}
          </Typography>
        )}
      </Box>
    </Box>
    {p.description && (
      <Typography dir="auto" sx={{ fontSize: "0.8125rem", color: "text.secondary", lineHeight: 1.55, ...clamp(2) }}>{p.description}</Typography>
    )}
    {p.tech.length > 0 && (
      <Box sx={{ mt: "auto", pt: 0.25 }}>
        <TechChips items={p.tech} max={4} />
      </Box>
    )}
  </Box>
);

const FEATURED_TITLE = "Featured projects";
const MORE_TITLE = "More projects";

const groupTitleSx = { fontSize: "0.8125rem", fontWeight: 600, color: "text.secondary", mb: 1.25 } as const;

/**
 * Both groups are two-row horizontal carousels, so the section stays short however many projects Notion
 * has. Featured (Notion `Featured` checkbox, any number): large cards, two per row from `sm` up. Every
 * other project: compact cards. A group with one or two cards uses a single row.
 */
const Projects = ({ projects }: { projects: ProjectItem[] }) => {
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);
  const titled = featured.length > 0 && rest.length > 0;
  return (
    <Section id="projects" title="Projects" kicker="Selected work">
      {featured.length > 0 && (
        <Box data-reveal="">
          {titled && (
            <Typography component="h3" sx={groupTitleSx}>
              {FEATURED_TITLE} · {featured.length}
            </Typography>
          )}
          <CardCarousel label={FEATURED_TITLE} rows={featured.length > 2 ? 2 : 1}>
            {featured.map((p) => (
              <FeaturedCard key={p.id} p={p} />
            ))}
          </CardCarousel>
        </Box>
      )}
      {rest.length > 0 && (
        <Box data-reveal="" sx={{ mt: featured.length > 0 ? 3 : 0 }}>
          {titled && (
            <Typography component="h3" sx={groupTitleSx}>
              {MORE_TITLE} · {rest.length}
            </Typography>
          )}
          <CardCarousel label={featured.length > 0 ? MORE_TITLE : "Projects"} rows={rest.length > 2 ? 2 : 1}>
            {rest.map((p) => (
              <CompactCard key={p.id} p={p} />
            ))}
          </CardCarousel>
        </Box>
      )}
    </Section>
  );
};

export default Projects;
