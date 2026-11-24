import { Box, Link, Typography } from "@mui/material";
import ArrowOutward from "@mui/icons-material/ArrowOutward";

import type { DesignPortfolio as DesignPortfolioData, DesignSample } from "@/src/lib/portfolio/resume/types";
import { pixel } from "@/src/lib/portfolio/theme/portfolioTheme";
import { arabicFont } from "@/src/lib/utils/fonts";
import DesignSampleCard, { arabicFontFamily } from "./DesignSampleCard";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "other";

/** Rows grouped by `Product`, keeping Notion order (first appearance). */
export const byProduct = (samples: DesignSample[]) => {
  const groups = new Map<string, DesignSample[]>();
  for (const s of samples) groups.set(s.product, [...(groups.get(s.product) ?? []), s]);
  return [...groups.entries()].map(([product, items]) => ({ product, id: `design-${slug(product)}`, items }));
};

const Kicker = () => (
  <>
    EN +{" "}
    <Box component="span" lang="ar" sx={{ fontFamily: arabicFontFamily, letterSpacing: 0 }}>
      العربية
    </Box>{" "}
    · RTL
  </>
);

const kickerSx = { fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "primary.main" } as const;

export interface DesignPortfolioProps {
  design: DesignPortfolioData;
  /**
   * "page": /design (h1 hero, products as h2, wide two-column intro).
   * "section": the #design section of "/" (h2, products as h3, a link to the shareable /design page).
   */
  variant: "page" | "section";
}

/**
 * The bilingual design portfolio, shared by /design and the #design section of the home page so both
 * always show the same Notion content: title + English intro + Arabic intro (dir="rtl" lang="ar", Cairo),
 * product shortcuts, and one card per "Design Samples" row grouped by product.
 */
const DesignPortfolio = ({ design, variant }: DesignPortfolioProps) => {
  const page = variant === "page";
  const groups = byProduct(design.samples);
  const title = design.section?.title || "Design";
  const productHeading = page ? "h2" : "h3";
  const cardHeading = page ? "h3" : "h4";

  return (
    <Box
      component="section"
      id="design"
      aria-labelledby="design-title"
      className={arabicFont.variable}
      sx={{ pt: page ? { xs: 5, md: 8 } : 0, mt: page ? 0 : { xs: 6, md: 7 }, scrollMarginTop: 80 }}
    >
      <Box className={page ? "hero-in" : undefined} data-reveal={page ? undefined : ""}>
        <Typography component="p" sx={{ ...kickerSx, mb: page ? 1 : 0.5 }}>
          <Kicker />
        </Typography>
        <Typography
          id="design-title"
          variant={page ? "h1" : "h2"}
          sx={page ? { mb: 2 } : { fontSize: "1.25rem", letterSpacing: "-0.02em", mb: 2 }}
        >
          {title}
        </Typography>

        <Box
          sx={{
            display: "grid",
            gap: page ? { xs: 2.5, md: 4 } : 2,
            gridTemplateColumns: page ? { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" } : "1fr",
            alignItems: "start",
          }}
        >
          {design.section?.intro && (
            <Typography sx={{ fontSize: page ? { xs: "1rem", md: "1.0625rem" } : "0.9375rem", lineHeight: 1.65, color: "text.secondary" }}>
              {design.section.intro}
            </Typography>
          )}
          {design.section?.introAr && (
            <Typography
              dir="rtl"
              lang="ar"
              sx={{
                fontFamily: arabicFontFamily,
                fontSize: page ? { xs: "1.0625rem", md: "1.125rem" } : "1rem",
                lineHeight: 1.9,
                color: "text.primary",
                borderInlineStart: "4px solid",
                borderColor: pixel.fill,
                paddingInlineStart: 2,
              }}
            >
              {design.section.introAr}
            </Typography>
          )}
        </Box>

        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1, mt: 3 }}>
          {groups.length > 1 &&
            groups.map((g) => (
              <Box
                key={g.id}
                component="a"
                href={`#${g.id}`}
                sx={{
                  px: 1.5,
                  py: 0.5,
                  fontSize: "0.8125rem",
                  fontWeight: 600,
                  color: "text.primary",
                  textDecoration: "none",
                  border: "1px solid",
                  borderColor: pixel.line,
                  boxShadow: pixel.shadowSm,
                  bgcolor: "background.paper",
                  "&:hover": { bgcolor: pixel.fill, color: pixel.onFill },
                }}
              >
                {g.product || "Other"} · {g.items.length}
              </Box>
            ))}
          {!page && (
            <Link
              href="/design"
              underline="hover"
              sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, ml: { sm: "auto" }, fontSize: "0.875rem", fontWeight: 600 }}
            >
              Open as a page
              <ArrowOutward sx={{ fontSize: "1rem" }} aria-hidden />
            </Link>
          )}
        </Box>
      </Box>

      {groups.map((g) => (
        <Box key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} sx={{ mt: page ? { xs: 6, md: 7 } : 4, scrollMarginTop: 80 }}>
          <Box data-reveal="" sx={{ mb: 2 }}>
            <Typography component="p" sx={{ ...kickerSx, mb: 0.5 }}>
              {g.items.length} {g.items.length === 1 ? "format" : "formats"}
            </Typography>
            <Typography id={`${g.id}-title`} component={productHeading} sx={{ fontWeight: 600, fontSize: page ? "1.25rem" : "1.0625rem", letterSpacing: "-0.02em" }}>
              {g.product || "Other"}
            </Typography>
          </Box>
          <Box sx={{ display: "grid", gap: 3 }}>
            {g.items.map((s) => (
              <DesignSampleCard key={s.id} sample={s} headingLevel={cardHeading} />
            ))}
          </Box>
        </Box>
      ))}
    </Box>
  );
};

export default DesignPortfolio;
