import { Box } from "@mui/material";

import type { ResumeMeta } from "@/src/lib/portfolio/resume/types";
import { SITE } from "@/src/lib/portfolio/site";
import { monoFamily, pixel } from "@/src/lib/portfolio/theme/portfolioTheme";
import { formatLisbon } from "./format";
import RelativeTime from "./RelativeTime";
import Section from "./Section";

/** Recruiter-skimmable Next.js showcase: what the site does, not a spec sheet. */
const POINTS: { k: string; v: React.ReactNode }[] = [
  { k: "Server Components", v: <>Next.js 16 App Router, rendered on the server. <b>Notion is the CMS</b>: every word on this page is read from it and validated with zod.</> },
  { k: "ISR", v: <>Static HTML refreshed every <b>{SITE.revalidateSeconds / 3600}h</b>, plus on-demand revalidation by cache tag when the content changes.</> },
  { k: "Image proxies", v: <>Notion file URLs expire, so logos and the portrait go through route handlers that convert to <b>WebP</b> once and serve from the CDN.</> },
  { k: "Resilient", v: <>If Notion fails, the last good page keeps serving; with no good page at all, a <b>maintenance screen</b> takes over.</> },
  { k: "Quality", v: <>Lighthouse accessibility <b>100</b>, layout shift <b>0</b>, axe-clean in light and dark.</> },
];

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
      <Box sx={{ mt: 2, pt: 1.5, borderTop: "1px solid", borderColor: "divider", fontFamily: monoFamily, fontSize: "0.72rem", color: "text.secondary" }}>
        content refreshed from Notion <RelativeTime iso={meta.renderedAt} />
        {formatLisbon(meta.renderedAt)}
      </Box>
    </Box>
  </Section>
);

export default BuildPanel;
