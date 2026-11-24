import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Box, Container, Typography } from "@mui/material";

import DesignPortfolio from "@/src/components/portfolio/DesignPortfolio";
import PortfolioAppBar, { type PortfolioNavLink } from "@/src/components/portfolio/PortfolioAppBar";
import PortfolioDock from "@/src/components/portfolio/PortfolioDock";
import RevealOnScroll from "@/src/components/portfolio/RevealOnScroll";
import { loadResume } from "@/src/lib/portfolio/loadResume";
import { SITE } from "@/src/lib/portfolio/site";

/**
 * /design: bilingual (EN + Arabic RTL) design samples. Like "/", everything comes from Notion with ISR
 * (60 s): the "Design …" H2 section of the Resume page (heading, English intro, Arabic intro) and the
 * "Design Samples" database (one row per format; EN / AR images served by /design-image).
 */
export const revalidate = 60;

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
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <PortfolioAppBar name={profile.name} navLinks={nav} homeHref="/" maxWidth={1080} />

      <Container component="main" id="main" maxWidth={false} sx={{ maxWidth: 1080, pb: 16 }}>
        <DesignPortfolio design={design} variant="page" />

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
        sections={["design"]}
        homeHref="/"
      />
      <RevealOnScroll />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
};

export default DesignPage;
