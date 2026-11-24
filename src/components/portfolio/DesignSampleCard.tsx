import { Box, Link, Typography } from "@mui/material";
import OpenInNew from "@mui/icons-material/OpenInNew";

import type { DesignImage, DesignSample } from "@/src/lib/portfolio/resume/types";
import { monoFamily, pixel } from "@/src/lib/portfolio/theme/portfolioTheme";

/** Font stack for Arabic blocks: Cairo (Arabic subset, --font-arabic) then Geist for Latin runs. */
export const arabicFontFamily = "var(--font-arabic), var(--font-geist), system-ui, sans-serif";

const frameSx = {
  display: "block",
  width: "100%",
  height: "auto",
  border: "1px solid",
  borderColor: pixel.line,
  boxShadow: pixel.shadowSm,
  bgcolor: "background.default",
} as const;

const Images = ({ images }: { images: DesignImage[] }) => (
  <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: images.length > 1 ? "repeat(2, minmax(0, 1fr))" : "1fr" }}>
    {images.map((img) => (
      // Plain <img>: the proxy already serves resized WebP. The space is reserved with CSS aspect-ratio (from
      // Notion `Size`), not width/height attributes: ad blockers hide <img width="728" height="90"> and other
      // IAB ad sizes, which are exactly the display-banner samples.
      <Box
        key={img.src}
        component="img"
        src={img.src}
        alt={img.alt}
        loading="lazy"
        decoding="async"
        sx={{ ...frameSx, ...(img.width && img.height && { aspectRatio: `${img.width} / ${img.height}` }) }}
      />
    ))}
  </Box>
);

const Variant = ({ lang, images }: { lang: "en" | "ar"; images: DesignImage[] }) => {
  const ar = lang === "ar";
  return (
    <Box component="figure" dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"} sx={{ m: 0, minWidth: 0 }}>
      <Typography
        component="figcaption"
        sx={{
          mb: 1,
          fontSize: "0.75rem",
          fontWeight: 600,
          letterSpacing: ar ? 0 : "0.08em",
          textTransform: ar ? "none" : "uppercase",
          color: "text.secondary",
          fontFamily: ar ? arabicFontFamily : undefined,
        }}
      >
        {ar ? "العربية · من اليمين إلى اليسار" : "English · LTR"}
      </Typography>
      <Images images={images} />
    </Box>
  );
};

/** Anchor id of one format inside its product card (deep links from the home preview). */
export const formatAnchor = (id: string) => `format-${id}`;

/**
 * One "Design Samples" row, rendered as a section of its product card (DesignPortfolio draws the card and
 * the dividers): EN and AR renders side by side (stacked on phones), bilingual notes, a link to the Figma
 * frame and, when the row's `Embed` box is ticked, a live Figma embed that only loads once the visitor
 * opens it (closed <details> content is never fetched).
 */
const DesignSampleCard = ({ sample, headingLevel = "h3" }: { sample: DesignSample; headingLevel?: "h3" | "h4" }) => {
  const titleId = `design-${sample.id}`;
  return (
    <Box component="article" id={formatAnchor(sample.id)} aria-labelledby={titleId} sx={{ p: { xs: 2, sm: 3 }, scrollMarginTop: 80 }}>
      <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: 1, mb: 2 }}>
        <Typography id={titleId} component={headingLevel} sx={{ fontWeight: 600, fontSize: "1rem", lineHeight: 1.3 }}>
          {sample.format || sample.name}
        </Typography>
        {sample.size && (
          <Typography component="span" sx={{ fontFamily: monoFamily, fontSize: "0.75rem", color: "text.secondary" }}>
            {sample.size}
          </Typography>
        )}
      </Box>

      {/* Always two columns on desktop: a row with only one language keeps the same image size as the others. */}
      <Box sx={{ display: "grid", gap: { xs: 2.5, md: 3 }, gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" } }}>
        {sample.en.length > 0 && <Variant lang="en" images={sample.en} />}
        {sample.ar.length > 0 && <Variant lang="ar" images={sample.ar} />}
      </Box>

      {(sample.description || sample.descriptionAr) && (
        <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" }, mt: 2.5 }}>
          {sample.description && (
            <Typography sx={{ fontSize: "0.875rem", lineHeight: 1.6, color: "text.secondary" }}>{sample.description}</Typography>
          )}
          {sample.descriptionAr && (
            <Typography dir="rtl" lang="ar" sx={{ fontSize: "0.9375rem", lineHeight: 1.8, color: "text.secondary", fontFamily: arabicFontFamily }}>
              {sample.descriptionAr}
            </Typography>
          )}
        </Box>
      )}

      {sample.figmaUrl && (
        <Box sx={{ mt: 2.5, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2 }}>
          <Link
            href={sample.figmaUrl}
            target="_blank"
            rel="noopener noreferrer"
            underline="hover"
            sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, fontSize: "0.875rem", fontWeight: 600 }}
          >
            Open in Figma
            <OpenInNew sx={{ fontSize: "1rem" }} aria-hidden />
            <Box component="span" sx={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>
              (opens in a new tab)
            </Box>
          </Link>
        </Box>
      )}

      {sample.embedUrl && (
        <Box component="details" sx={{ mt: 2, "& > summary": { cursor: "pointer", fontSize: "0.875rem", fontWeight: 500, color: "text.secondary" } }}>
          <summary>Live Figma embed</summary>
          <Box
            component="iframe"
            src={sample.embedUrl}
            title={`${sample.name} in Figma`}
            loading="lazy"
            allowFullScreen
            sx={{ display: "block", width: "100%", aspectRatio: "16 / 10", border: "1px solid", borderColor: pixel.line, mt: 1.5 }}
          />
        </Box>
      )}
    </Box>
  );
};

export default DesignSampleCard;
