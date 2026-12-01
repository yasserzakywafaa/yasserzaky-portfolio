import Image from "next/image";
import { Box, Link, Typography } from "@mui/material";

import type { AgentItem, AgentTool, AgentsPortfolio } from "@/src/lib/portfolio/resume/types";
import AgentsCarousel from "./AgentsCarousel";
import Section from "./Section";
import TechChips from "./TechChips";
import { hostOf } from "./format";
import { pixel, pixelHover } from "@/src/lib/portfolio/theme/portfolioTheme";

/** Screen-reader-only text (explicit px: numeric sx sizes <= 1 would mean a fraction of the parent). */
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

const cardSx = {
  position: "relative",
  display: "flex",
  flexDirection: "column",
  gap: 1,
  // border-box: `height: 100%` must include the padding, or the card overflows its (clipped) slide.
  boxSizing: "border-box",
  height: "100%",
  p: 2,
  border: "1px solid",
  borderColor: pixel.line,
  borderRadius: 0,
  bgcolor: "background.paper",
  boxShadow: pixel.shadow,
  ...pixelHover,
  "&:has(a:focus-visible)": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: "4px" },
  "& a:focus-visible": { outline: "none" },
} as const;

/**
 * Tool logo on a light tile in both themes (most brand icons are drawn for light backgrounds). The
 * /logo/<id> route already normalises size and format, so next/image skips the optimiser.
 */
const ToolIcon = ({ icon, size, title }: { icon: NonNullable<AgentTool["icon"]>; size: number; title: string }) => (
  <Box
    component="span"
    title={title}
    sx={{ position: "relative", display: "inline-block", flex: "none", width: size, height: size, bgcolor: "#fff", border: "1px solid", borderColor: pixel.line, overflow: "hidden" }}
  >
    {/* Decorative: the tool's name is in the chips below and in the tooltip. */}
    <Image src={icon.src} alt="" fill unoptimized sizes={`${size}px`} style={{ objectFit: "contain", padding: Math.max(2, Math.round(size * 0.14)), boxSizing: "border-box" }} />
  </Box>
);

/** Logos shown in a card's brand row; the chips below always list every tool. */
const MAX_ICONS = 6;

/**
 * Line clamps keep every card the same shape whatever is typed in Notion: the slides already stretch to the
 * tallest card, and the clamps stop one long text from making the whole row tall. Clamped text keeps its full
 * value in a `title` tooltip (and in the DOM, so screen readers and search still get all of it).
 */
const clamp = (lines: number) =>
  ({ display: "-webkit-box", WebkitLineClamp: lines, WebkitBoxOrient: "vertical", overflow: "hidden" }) as const;
const LINES = { name: 2, type: 1, description: 4, fact: 2 } as const;

const Fact = ({ label, value }: { label: string; value: string }) => (
  <Box sx={{ display: "flex", gap: 1, alignItems: "baseline" }}>
    <Typography component="dt" sx={{ fontSize: "0.72rem", fontWeight: 600, color: "text.secondary", flex: "none", minWidth: 64, textTransform: "uppercase", letterSpacing: "0.06em" }}>
      {label}
    </Typography>
    <Typography component="dd" dir="auto" title={value} sx={{ m: 0, fontSize: "0.8125rem", lineHeight: 1.5, minWidth: 0, ...clamp(LINES.fact) }}>
      {value}
    </Typography>
  </Box>
);

const AgentCard = ({ a }: { a: AgentItem }) => {
  const host = hostOf(a.url);
  const icons = a.tools.filter((t) => t.icon);
  return (
    <Box component="article" sx={cardSx}>
      {icons.length > 0 && (
        // Brand row: the tools' logos at a glance (names are in the chips below, so this row is decorative).
        <Box aria-hidden sx={{ display: "flex", gap: 0.75, mb: 0.5 }}>
          {icons.slice(0, MAX_ICONS).map((t) => (
            <ToolIcon key={t.name} icon={t.icon!} size={30} title={t.name} />
          ))}
          {icons.length > MAX_ICONS && (
            <Box component="span" sx={{ alignSelf: "center", fontSize: "0.75rem", fontWeight: 600, color: "text.secondary" }}>
              +{icons.length - MAX_ICONS}
            </Box>
          )}
        </Box>
      )}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 1 }}>
        <Typography component="h3" title={a.name} sx={{ fontWeight: 600, fontSize: "1rem", lineHeight: 1.3, minWidth: 0, ...clamp(LINES.name) }}>
          {a.url ? (
            <Link
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              underline="none"
              color="text.primary"
              sx={{ "&::after": { content: '""', position: "absolute", inset: 0 } }}
            >
              {a.name}
              <Box component="span" sx={srOnly}>
                {" "}
                (opens in a new tab)
              </Box>
            </Link>
          ) : (
            a.name
          )}
        </Typography>
        {host && (
          <Typography aria-hidden sx={{ fontSize: "0.7rem", color: "text.secondary", whiteSpace: "nowrap", flex: "none" }}>
            {host} ↗
          </Typography>
        )}
      </Box>
      {a.type && (
        <Typography title={a.type} sx={{ fontSize: "0.75rem", color: "primary.main", fontWeight: 600, ...clamp(LINES.type) }}>
          {a.type}
        </Typography>
      )}
      {a.description && (
        <Typography dir="auto" title={a.description} sx={{ fontSize: "0.875rem", color: "text.secondary", lineHeight: 1.6, ...clamp(LINES.description) }}>
          {a.description}
        </Typography>
      )}
      {(a.schedule || a.outcome) && (
        <Box component="dl" sx={{ m: 0, display: "grid", gap: 0.5 }}>
          {a.schedule && <Fact label="Runs" value={a.schedule} />}
          {a.outcome && <Fact label="Result" value={a.outcome} />}
        </Box>
      )}
      {a.tools.length > 0 && (
        <Box sx={{ mt: "auto", pt: 0.75 }}>
          <TechChips items={a.tools.map((t) => t.name)} />
        </Box>
      )}
    </Box>
  );
};

/**
 * Section title: Notion's agents H2 (or the database title); intro: the paragraph under that H2.
 * Cards: the agents database, in a horizontal Swiper carousel. Tool icons: the "AI Tools" database.
 */
const Agents = ({ agents }: { agents: AgentsPortfolio }) => {
  const title = agents.section?.title || "AI agents & automation";
  return (
    <Section id="agents" title={title}>
      {agents.section?.intro && (
        <Typography dir="auto" data-reveal="" sx={{ fontSize: "0.9375rem", color: "text.secondary", lineHeight: 1.65, mb: 2.25, maxWidth: 600 }}>
          {agents.section.intro}
        </Typography>
      )}
      <Box data-reveal="">
        <AgentsCarousel label={title}>
          {agents.items.map((a) => (
            <AgentCard key={a.id} a={a} />
          ))}
        </AgentsCarousel>
      </Box>
    </Section>
  );
};

export default Agents;
