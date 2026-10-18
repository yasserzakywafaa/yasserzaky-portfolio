import { Box } from "@mui/material";

import type { ResumeMeta } from "@/src/lib/portfolio/resume/types";
import { SITE } from "@/src/lib/portfolio/site";
import { monoFamily, pixel } from "@/src/lib/portfolio/theme/portfolioTheme";
import { formatLisbon } from "./format";
import RelativeTime from "./RelativeTime";
import Section from "./Section";
import TechChips from "./TechChips";

/** Recruiter-skimmable Next.js showcase: what the site does, not a spec sheet. */
const HOURS = SITE.revalidateSeconds / 3600;

const POINTS: { k: string; v: React.ReactNode }[] = [
  { k: "Server-rendered", v: <>Built with the Next.js App Router. Pages are rendered on the server, so they load fast and read well <b>even without JavaScript</b>.</> },
  { k: "Notion is the CMS", v: <>Every word is pulled from Notion and checked before it&apos;s shown. Editing the resume in Notion <b>updates the site</b>.</> },
  { k: "Fresh and fast", v: <>The page is pre-built and refreshed <b>every {HOURS === 1 ? "hour" : `${HOURS} hours`}</b>, or right away when the content changes.</> },
  { k: "Light images", v: <>Logos and the photo are converted to <b>small WebP files</b> once and served from a global CDN.</> },
  { k: "Built to last", v: <>If Notion is ever down, the last good version stays online. Accessibility score <b>100</b>, no layout shift.</> },
];

/** Library names live here as small tags, not in the prose. */
const STACK = ["Next.js 16", "React 19", "TypeScript", "Server Components", "ISR", "Notion API", "MUI"];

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
      <Box sx={{ mt: 2 }}>
        <TechChips items={STACK} />
      </Box>
      <Box sx={{ mt: 2, pt: 1.5, borderTop: "1px solid", borderColor: "divider", fontFamily: monoFamily, fontSize: "0.72rem", color: "text.secondary" }}>
        content refreshed from Notion <RelativeTime iso={meta.renderedAt} />
        {formatLisbon(meta.renderedAt)}
      </Box>
    </Box>
  </Section>
);

export default BuildPanel;
