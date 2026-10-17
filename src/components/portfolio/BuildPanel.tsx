import { Box } from "@mui/material";

import type { ResumeMeta } from "@/src/lib/portfolio/resume/types";
import { SITE } from "@/src/lib/portfolio/site";
import { monoFamily } from "@/src/lib/portfolio/theme/portfolioTheme";
import { formatLisbon } from "./format";
import LiveVitals from "./LiveVitals";
import RelativeTime from "./RelativeTime";
import Section from "./Section";

const Row = ({ k, children }: { k: string; children: React.ReactNode }) => (
  <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", gap: { xs: 0, sm: 2 }, py: { xs: 0.6, sm: 0.35 }, lineHeight: { xs: 1.5, sm: 1.8 } }}>
    <Box component="dt" sx={{ color: "text.secondary", whiteSpace: "nowrap", fontSize: { xs: "0.7rem", sm: "inherit" } }}>{k}</Box>
    <Box component="dd" sx={{ m: 0, textAlign: { xs: "left", sm: "right" } }}>{children}</Box>
  </Box>
);

const BuildPanel = ({ meta }: { meta: ResumeMeta }) => (
  <Section id="built" title="How this site is built">
    <Box
      component="dl"
      data-reveal=""
      sx={{
        m: 0,
        p: 2,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: "12px",
        bgcolor: "background.paper",
        fontFamily: monoFamily,
        fontSize: "0.78rem",
                "& b": { color: "primary.main", fontWeight: 600 },
      }}
    >
      <Row k="rendering">
        Server Components · static + <b>ISR {SITE.revalidateSeconds / 3600}h</b>
      </Row>
      <Row k="content source">
        {meta.source === "notion-live" ? <b>Notion (live)</b> : <span>Notion snapshot</span>} → getResume() → typed Resume
      </Row>
      <Row k="content as of">{formatLisbon(meta.fetchedAt)}</Row>
      <Row k="last revalidated">
        <RelativeTime iso={meta.renderedAt} />
        {formatLisbon(meta.renderedAt)}
      </Row>
      <Row k="your LCP · INP · CLS">
        <LiveVitals />
      </Row>
      <Row k="stack">Next.js 16 · React 19 · MUI 9 · Geist</Row>
    </Box>
  </Section>
);

export default BuildPanel;
