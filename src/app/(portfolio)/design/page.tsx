import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Box, Container, Typography } from "@mui/material";

import DesignSampleCard, { arabicFontFamily } from "@/src/components/portfolio/DesignSampleCard";
import PortfolioAppBar, { type PortfolioNavLink } from "@/src/components/portfolio/PortfolioAppBar";
import PortfolioDock from "@/src/components/portfolio/PortfolioDock";
import RevealOnScroll from "@/src/components/portfolio/RevealOnScroll";
import Section from "@/src/components/portfolio/Section";
import { loadResume } from "@/src/lib/portfolio/loadResume";
import type { DesignSample } from "@/src/lib/portfolio/resume/types";
import { SITE } from "@/src/lib/portfolio/site";
import { pixel } from "@/src/lib/portfolio/theme/portfolioTheme";
import { arabicFont } from "@/src/lib/utils/fonts";

/**
 * /design: bilingual (EN + Arabic RTL) design samples. Like "/", everything comes from Notion with ISR
 * (60 s): the "Design …" H2 section of the Resume page (heading, English intro, Arabic intro) and the
 * "Design Samples" database (one row per format; EN / AR images served by /design-image).
 */
export const revalidate = 60;

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "other";

/** Rows grouped by `Product`, keeping Notion order (first appearance). */
const byProduct = (samples: DesignSample[]) => {
  const groups = new Map<string, DesignSample[]>();
  for (const s of samples) groups.set(s.product, [...(groups.get(s.product) ?? []), s]);
  return [...groups.entries()].map(([product, items]) => ({ product, id: `design-${slug(product)}`, items }));
};

export const generateMetadata = async (): Promise<Metadata> => {
  const { profile, design } = await loadResume();
  const title = [design.section?.title || "Design", profile.name].filter(Boolean).join(" · ");
  const description = design.section?.intro || undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/design" },
    openGraph: { type: "website", title, description, url: "/design", siteName: profile.name, locale: "en", alternateLocale: ["ar"] },
    twitter: { card: "summary_large_image", title, description },
  };
};

const DesignPage = async () => {
  const resume = await loadResume();
  const { profile, design } = resume;
  if (!design.section && design.samples.length === 0) notFound();

  const groups = byProduct(design.samples);
  const nav: PortfolioNavLink[] = [
    ...(resume.work.length > 0 ? [{ id: "work", label: "Work", href: "/#work" }] : []),
    ...(resume.projects.length > 0 ? [{ id: "projects", label: "Projects", href: "/#projects" }] : []),
    { id: "design", label: "Design", href: "/design", current: true },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: design.section?.title,
    description: design.section?.intro || undefined,
    url: `${SITE.url}/design`,
    inLanguage: ["en", "ar"],
    author: { "@type": "Person", name: profile.name, url: SITE.url },
    hasPart: design.samples.map((s) => ({
      "@type": "CreativeWork",
      name: s.name,
      description: s.description || undefined,
      inLanguage: [s.en.length && "en", s.ar.length && "ar"].filter(Boolean),
      ...(s.figmaUrl && { url: s.figmaUrl }),
      image: [...s.en, ...s.ar].slice(0, 2).map((i) => new URL(i.src, SITE.url).toString()),
    })),
  };

  return (
    <Box className={arabicFont.variable}>
      <a className="skip-link" href="#main">Skip to content</a>
      <PortfolioAppBar name={profile.name} navLinks={nav} homeHref="/" maxWidth={1080} />

      <Container component="main" id="main" maxWidth={false} sx={{ maxWidth: 1080, pb: 16 }}>
        <Box component="section" id="top" aria-labelledby="design-title" className="hero-in" sx={{ pt: { xs: 5, md: 8 }, scrollMarginTop: 80 }}>
          <Typography component="p" sx={{ fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "primary.main", mb: 1 }}>
            EN +{" "}
            <Box component="span" lang="ar" sx={{ fontFamily: arabicFontFamily, letterSpacing: 0 }}>
              العربية
            </Box>{" "}
            · RTL
          </Typography>
          <Typography id="design-title" variant="h1" sx={{ mb: 2 }}>
            {design.section?.title || "Design"}
          </Typography>

          <Box sx={{ display: "grid", gap: { xs: 2.5, md: 4 }, gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" }, alignItems: "start" }}>
            {design.section?.intro && (
              <Typography sx={{ fontSize: { xs: "1rem", md: "1.0625rem" }, lineHeight: 1.65, color: "text.secondary" }}>{design.section.intro}</Typography>
            )}
            {design.section?.introAr && (
              <Typography
                dir="rtl"
                lang="ar"
                sx={{
                  fontFamily: arabicFontFamily,
                  fontSize: { xs: "1.0625rem", md: "1.125rem" },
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

          {groups.length > 1 && (
            <Box component="nav" aria-label="Products" sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 3.5 }}>
              {groups.map((g) => (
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
            </Box>
          )}
        </Box>

        {groups.map((g) => (
          <Section key={g.id} id={g.id} title={g.product || "Other"} kicker={`${g.items.length} ${g.items.length === 1 ? "format" : "formats"}`}>
            <Box sx={{ display: "grid", gap: 3 }}>
              {g.items.map((s) => (
                <DesignSampleCard key={s.id} sample={s} />
              ))}
            </Box>
          </Section>
        ))}

        <Box component="footer" sx={{ mt: 8, pt: 3, borderTop: "1px solid", borderColor: "divider" }}>
          <Typography sx={{ fontSize: "0.75rem", color: "text.secondary" }}>
            © {new Date(resume.meta.renderedAt).getFullYear()} {profile.name}
          </Typography>
        </Box>
      </Container>

      <PortfolioDock
        github={profile.links.github}
        linkedin={profile.links.linkedin}
        email={profile.email}
        resume={resume.resumes[0] ?? null}
        sections={[]}
        homeHref="/"
        design={{ href: "/design", label: "Design portfolio", current: true }}
      />
      <RevealOnScroll />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </Box>
  );
};

export default DesignPage;
