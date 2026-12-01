import { Box, Link, Typography } from "@mui/material";

import type { AgentItem, AgentsPortfolio } from "@/src/lib/portfolio/resume/types";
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

const Fact = ({ label, value }: { label: string; value: string }) => (
  <Box sx={{ display: "flex", gap: 1, alignItems: "baseline" }}>
    <Typography component="dt" sx={{ fontSize: "0.72rem", fontWeight: 600, color: "text.secondary", flex: "none", minWidth: 64, textTransform: "uppercase", letterSpacing: "0.06em" }}>
      {label}
    </Typography>
    <Typography component="dd" dir="auto" sx={{ m: 0, fontSize: "0.8125rem", lineHeight: 1.5, minWidth: 0 }}>
      {value}
    </Typography>
  </Box>
);

const AgentCard = ({ a }: { a: AgentItem }) => {
  const host = hostOf(a.url);
  return (
    <Box component="article" data-reveal="" sx={cardSx}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 1 }}>
        <Typography component="h3" sx={{ fontWeight: 600, fontSize: "1rem", lineHeight: 1.3, minWidth: 0 }}>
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
      {a.type && <Typography sx={{ fontSize: "0.75rem", color: "primary.main", fontWeight: 600 }}>{a.type}</Typography>}
      {a.description && (
        <Typography dir="auto" sx={{ fontSize: "0.875rem", color: "text.secondary", lineHeight: 1.6 }}>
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
        <Box sx={{ mt: "auto", pt: 0.5 }}>
          <TechChips items={a.tools} max={6} />
        </Box>
      )}
    </Box>
  );
};

/** Section title: Notion's agents H2 (or the database title); intro: the paragraph under that H2. Rows: the agents database. */
const Agents = ({ agents }: { agents: AgentsPortfolio }) => (
  <Section id="agents" title={agents.section?.title || "AI agents & automation"}>
    {agents.section?.intro && (
      <Typography dir="auto" sx={{ fontSize: "0.9375rem", color: "text.secondary", lineHeight: 1.65, mb: 2.25, maxWidth: 600 }}>
        {agents.section.intro}
      </Typography>
    )}
    <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
      {agents.items.map((a) => (
        <li key={a.id}>
          <AgentCard a={a} />
        </li>
      ))}
    </Box>
  </Section>
);

export default Agents;
