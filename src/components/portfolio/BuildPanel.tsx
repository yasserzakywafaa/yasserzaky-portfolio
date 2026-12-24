import { Box, Typography } from "@mui/material";
import { ScoreGauge } from "@yasserzakywafaa/client-core/web/motion";

import type { ResumeMeta } from "@/src/lib/portfolio/resume/types";
import { monoFamily, pixel } from "@/src/lib/portfolio/theme/portfolioTheme";
import { formatLisbon } from "./format";
import Section from "./Section";
import RelativeTime from "./RelativeTime";
import TechChips from "./TechChips";

/** Recruiter-skimmable Next.js showcase: what the site does, not a spec sheet. */
const POINTS: { k: string; v: React.ReactNode }[] = [
  { k: "Server-rendered", v: <>Built with the Next.js App Router. Pages are rendered on the server, so they load fast and read well <b>even without JavaScript</b>.</> },
  { k: "Notion is the CMS", v: <>Every word and image comes from Notion and is checked before it&apos;s shown. Nothing about me is <b>hardcoded</b> in the code.</> },
  { k: "Fresh within a minute", v: <>Pages refresh from Notion <b>every 60 seconds</b> in the background, so visitors always get a fast, ready page.</> },
  { k: "Light images", v: <>Logos and the photo are converted to <b>small WebP files</b> and cached on a global CDN until they change in Notion.</> },
  { k: "Built to last", v: <>If Notion is ever down, visitors still get <b>the last good version</b>. Nothing jumps while a page loads.</> },
];

/** Library names live here as small tags, not in the prose. */
const STACK = ["Next.js 16", "React 19", "TypeScript", "Server Components", "ISR (60s)", "Notion API", "MUI"];

const BuildPanel = ({ meta }: { meta: ResumeMeta }) => (
  <Section id="built" title="How this site is built">
    <Box
      data-reveal=""
      sx={{
        p: { xs: 2, sm: 2.5 },
        border: "1px solid",
        borderColor: pixel.line,
        borderRadius: 0,
        boxShadow: pixel.shadow,
        bgcolor: "background.paper",
        "& b": { color: "primary.main", fontWeight: 600 },
      }}
    >
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 1.5 }}>
        {POINTS.map((p) => (
          <Box component="li" key={p.k} sx={{ display: "flex", gap: 1.25, lineHeight: 1.6, fontSize: "0.9rem" }}>
            <Box component="span" aria-hidden sx={{ flex: "none", width: 8, height: 8, mt: "0.55em", bgcolor: pixel.fill, border: "1px solid", borderColor: pixel.line }} />
            <span>
              <Box component="strong" sx={{ fontWeight: 600 }}>{p.k}.</Box> <Box component="span" sx={{ color: "text.secondary" }}>{p.v}</Box>
            </span>
          </Box>
        ))}
      </Box>
      <Box sx={{ mt: 2.5, display: "flex", alignItems: "center", gap: { xs: 2, sm: 2.5 } }}>
        <Box sx={{ display: "grid", justifyItems: "center", gap: 0.75, flex: "none" }}>
          <ScoreGauge value={100} label="Accessibility score" size={84} thickness={10} sx={{ "& .gauge-value": { strokeLinecap: "butt" } }} />
          <Typography aria-hidden sx={{ fontSize: "0.75rem", fontWeight: 600, color: "text.secondary" }}>
            Accessibility
          </Typography>
        </Box>
        <TechChips items={STACK} />
      </Box>
      <Box sx={{ mt: 2, pt: 1.5, borderTop: "1px solid", borderColor: "divider", fontFamily: monoFamily, fontSize: "0.72rem", color: "text.secondary" }}>
        content refreshed from Notion <RelativeTime iso={meta.fetchedAt} />
        {formatLisbon(meta.fetchedAt)}
      </Box>
    </Box>
  </Section>
);

export default BuildPanel;
