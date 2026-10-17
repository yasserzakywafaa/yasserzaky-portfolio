import type { Metadata } from "next";
import { Box, Container, Typography } from "@mui/material";

import About from "@/src/components/portfolio/About";
import BuildPanel from "@/src/components/portfolio/BuildPanel";
import Contact from "@/src/components/portfolio/Contact";
import Hero from "@/src/components/portfolio/Hero";
import Languages from "@/src/components/portfolio/Languages";
import PortfolioAppBar from "@/src/components/portfolio/PortfolioAppBar";
import PortfolioDock from "@/src/components/portfolio/PortfolioDock";
import Projects from "@/src/components/portfolio/Projects";
import RevealOnScroll from "@/src/components/portfolio/RevealOnScroll";
import Section from "@/src/components/portfolio/Section";
import Skills from "@/src/components/portfolio/Skills";
import Timeline from "@/src/components/portfolio/Timeline";
import { formatPeriod } from "@/src/components/portfolio/format";
import { getResume } from "@/src/lib/portfolio/resume/getResume";
import { SITE } from "@/src/lib/portfolio/site";

// ISR: re-read Notion at most once an hour (plus on-demand revalidateTag later).
export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: SITE.title },
  description: SITE.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    title: SITE.title,
    description: SITE.description,
    url: "/",
    siteName: SITE.name,
  },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description },
};

const NAV = [
  { id: "work", label: "Work" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

const PortfolioPage = async () => {
  const resume = await getResume();
  const { profile } = resume;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    dateModified: resume.meta.notionEditedAt,
    mainEntity: {
      "@type": "Person",
      name: profile.name,
      jobTitle: profile.headline,
      email: `mailto:${profile.email}`,
      address: { "@type": "PostalAddress", addressLocality: "Faro", addressCountry: "PT" },
      url: SITE.url,
      image: new URL(profile.avatar?.src ?? "/avatar.webp", SITE.url).toString(),
      sameAs: [profile.links.linkedin, profile.links.github],
      knowsAbout: resume.skills.flatMap((g) => g.items).slice(0, 20),
      worksFor: resume.work.filter((w) => !w.period.end).map((w) => ({ "@type": "Organization", name: w.company })),
    },
  };

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <PortfolioAppBar name={profile.name} navLinks={NAV} />

      <Container component="main" id="main" maxWidth={false} sx={{ maxWidth: 720, pb: 16 }}>
        <Hero profile={profile} />
        <BuildPanel meta={resume.meta} />
        <About summary={profile.summary} />

        <Section id="work" title="Work experience">
          <Timeline
            items={resume.work.map((w) => ({
              id: w.id,
              title: w.company,
              subtitle: w.title,
              period: formatPeriod(w.period, "year"),
              location: w.location,
              url: w.url,
              bullets: w.highlights,
              tech: w.tech,
              tag: w.period.end === null ? "Now" : undefined,
            }))}
          />
        </Section>

        <Projects projects={resume.projects} />
        <Skills groups={resume.skills} workingSkills={resume.workingSkills} />

        <Section id="education" title="Education">
          <Timeline
            items={resume.education.map((e, i) => ({
              id: `edu-${i}`,
              title: e.school,
              subtitle: e.degree,
              period: formatPeriod(e.period, "year"),
              location: e.location,
              bullets: e.notes,
            }))}
          />
        </Section>

        <Languages languages={resume.languages} />
        <Contact profile={profile} />

        <Box component="footer" sx={{ mt: 8, pt: 3, borderTop: "1px solid", borderColor: "divider" }}>
          <Typography sx={{ fontSize: "0.75rem", color: "text.secondary" }}>
            © {new Date(resume.meta.renderedAt).getFullYear()} {profile.name} · Built with Next.js App Router on
            nextjs-api-boilerplate · Content from Notion
          </Typography>
        </Box>
      </Container>

      <PortfolioDock github={profile.links.github} linkedin={profile.links.linkedin} email={profile.email} />
      <RevealOnScroll />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
};

export default PortfolioPage;
