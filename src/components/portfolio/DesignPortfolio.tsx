import { Box, Typography } from "@mui/material";
import ArrowForward from "@mui/icons-material/ArrowForward";
import { AnimatedNumber } from "@yasserzakywafaa/client-core/web/motion";

import type { DesignPortfolio as DesignPortfolioData, DesignSample } from "@/src/lib/portfolio/resume/types";
import { pixel } from "@/src/lib/portfolio/theme/portfolioTheme";
import { arabicFont } from "@/src/lib/utils/fonts";
import DesignSampleCard, { arabicFontFamily, formatAnchor } from "./DesignSampleCard";
import { MorphButton, MorphCard, MorphLink, MorphTitle } from "./Morph";

/** Home preview: this many products, one format each; the full set is on /design. */
export const PREVIEW_PRODUCTS = 1;
export const PREVIEW_PER_PRODUCT = 1;
const SEE_ALL = "Explore all designs";

const formatChipSx = {
  px: 1,
  py: 0.25,
  fontSize: "0.75rem",
  fontWeight: 600,
  color: "text.secondary",
  textDecoration: "none",
  border: "1px solid",
  borderColor: "divider",
  "&:hover": { color: "text.primary", borderColor: pixel.line },
} as const;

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
   * "section": the #design section of "/": a preview (PREVIEW_PRODUCTS products, PREVIEW_PER_PRODUCT formats
   *   each) with links to the full, shareable /design page.
   */
  variant: "page" | "section";
}

/**
 * The bilingual design portfolio, shared by /design and the #design section of the home page so both
 * always show the same Notion content: title + English intro + Arabic intro (dir="rtl" lang="ar", Cairo),
 * product shortcuts, and one card per product with a divided section per "Design Samples" row.
 */
const DesignPortfolio = ({ design, variant }: DesignPortfolioProps) => {
  const page = variant === "page";
  const groups = byProduct(design.samples);
  const shownGroups = page ? groups : groups.slice(0, PREVIEW_PRODUCTS);
  // Product shortcuts jump within this page, or to /design for products the home preview leaves out.
  const productHref = (id: string) => (shownGroups.some((g) => g.id === id) ? `#${id}` : `/design#${id}`);
  // The preview card that grows into the same card on /design.
  const previewId = shownGroups[0]?.id ?? "design";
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
                href={productHref(g.id)}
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
                {g.product || "Other"} · <AnimatedNumber value={g.items.length} animateOnMount />
              </Box>
            ))}
          {!page && (
            <MorphLink
              href="/design"
              morphId={previewId}
              underline="hover"
              sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, ml: { sm: "auto" }, fontSize: "0.875rem", fontWeight: 600 }}
            >
              {SEE_ALL}
              <ArrowForward sx={{ fontSize: "1rem" }} aria-hidden />
            </MorphLink>
          )}
        </Box>
      </Box>

      {shownGroups.map((g) => {
        const shown = page ? g.items : g.items.slice(0, PREVIEW_PER_PRODUCT);
        const more = g.items.slice(shown.length);
        return (
          <MorphCard
            key={g.id}
            component="section"
            id={g.id}
            aria-labelledby={`${g.id}-title`}
            data-reveal=""
            sx={{ mt: page ? { xs: 5, md: 6 } : 4, scrollMarginTop: 80, border: "1px solid", borderColor: pixel.line, bgcolor: "background.paper", boxShadow: pixel.shadow }}
          >
            {/* Product header: name + format count, and (full page) shortcuts to each format */}
            <Box sx={{ px: { xs: 2, sm: 3 }, py: 2, borderBottom: "1px solid", borderColor: "divider", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 1.5 }}>
              <Box>
                <Typography component="p" sx={{ ...kickerSx, mb: 0.25 }}>
                  <AnimatedNumber value={g.items.length} animateOnMount /> {g.items.length === 1 ? "format" : "formats"} · EN + AR
                </Typography>
                <MorphTitle morphId={g.id} id={`${g.id}-title`} component={productHeading} sx={{ fontWeight: 700, fontSize: page ? "1.375rem" : "1.125rem", letterSpacing: "-0.02em" }}>
                  {g.product || "Other"}
                </MorphTitle>
              </Box>
              {page && g.items.length > 1 && (
                <Box component="nav" aria-label={`${g.product} formats`} sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  {g.items.map((s) => (
                    <Box key={s.id} component="a" href={`#${formatAnchor(s.id)}`} sx={formatChipSx}>
                      {s.format || s.name}
                    </Box>
                  ))}
                </Box>
              )}
            </Box>

            {/* One divided section per format */}
            <Box sx={{ "& > article + article": { borderTop: "1px solid", borderColor: "divider" } }}>
              {shown.map((s) => (
                <DesignSampleCard key={s.id} sample={s} headingLevel={cardHeading} />
              ))}
            </Box>

            {/* Home preview: the rest of this product lives on /design */}
            {more.length > 0 && (
              <Box sx={{ px: { xs: 2, sm: 3 }, py: 2, borderTop: "1px solid", borderColor: "divider", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 1.5 }}>
                <Typography sx={{ fontSize: "0.8125rem", color: "text.secondary" }}>
                  +{more.length} more: {more.map((s) => s.format || s.name).join(" · ")}
                </Typography>
                <MorphLink href={`/design#${g.id}`} morphId={g.id} underline="hover" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, fontSize: "0.875rem", fontWeight: 600 }}>
                  All {g.product} designs
                  <ArrowForward sx={{ fontSize: "1rem" }} aria-hidden />
                </MorphLink>
              </Box>
            )}
          </MorphCard>
        );
      })}

      {!page && groups.length > 0 && (
        <Box sx={{ mt: 4, display: "flex", justifyContent: "center" }}>
          <MorphButton href="/design" morphId={previewId} variant="contained" color="primary" endIcon={<ArrowForward aria-hidden />}>
            {SEE_ALL}
          </MorphButton>
        </Box>
      )}
    </Box>
  );
};

export default DesignPortfolio;
