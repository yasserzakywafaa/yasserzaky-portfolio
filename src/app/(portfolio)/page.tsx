import type { Metadata } from "next";
import { Box, Container, Typography } from "@mui/material";

import About from "@/src/components/portfolio/About";
import Agents from "@/src/components/portfolio/Agents";
import BuildPanel from "@/src/components/portfolio/BuildPanel";
import Contact from "@/src/components/portfolio/Contact";
import DesignPortfolio from "@/src/components/portfolio/DesignPortfolio";
import Hero from "@/src/components/portfolio/Hero";
import Languages from "@/src/components/portfolio/Languages";
import PortfolioAppBar, { type PortfolioNavLink } from "@/src/components/portfolio/PortfolioAppBar";
import PortfolioDock from "@/src/components/portfolio/PortfolioDock";
import Projects from "@/src/components/portfolio/Projects";
import RevealOnScroll from "@/src/components/portfolio/RevealOnScroll";
import Section from "@/src/components/portfolio/Section";
import Skills from "@/src/components/portfolio/Skills";
import Timeline from "@/src/components/portfolio/Timeline";
import { formatPeriod } from "@/src/components/portfolio/format";
import { loadResume } from "@/src/lib/portfolio/loadResume";
import { SITE } from "@/src/lib/portfolio/site";

/**
 * ISR, 60 s window (stale-while-revalidate): visitors get the cached page from the edge; the first visit
 * after 60 s triggers a background regeneration that re-reads Notion (getRawResume).
 * Failure handling:
 * - Notion fails during a regeneration: the data cache hands back the last good read, and if even that
 *   is missing the render throws, which makes Next keep serving the last good page;
 * - Notion fails at build (no copy exists yet): the build does not fail; "/" is prerendered as a redirect
 *   to /maintenance (503 + Retry-After, see src/proxy.ts) and regenerates from Notion 60 s later.
 */
export const revalidate = 60;

export const generateMetadata = async (): Promise<Metadata> => {
  const { profile } = await loadResume();
  const title = [profile.name, profile.headline].filter(Boolean).join(" · ");
  const description = profile.summary || undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
    openGraph: { type: "profile", title, description, url: "/", siteName: profile.name },
    twitter: { card: "summary_large_image", title, description },
  };
};

const PortfolioPage = async () => {
  const resume = await loadResume();
  const { profile } = resume;
  const hasContact = Boolean(profile.email || profile.links.linkedin || profile.links.github || resume.resumes.length);

  const hasDesign = resume.design.samples.length > 0;
  const hasAgents = resume.agents.items.length > 0;
  const nav = [
    hasAgents && { id: "agents", label: "Agents" },
    resume.work.length > 0 && { id: "work", label: "Work" },
    resume.projects.length > 0 && { id: "projects", label: "Projects" },
    resume.skills.length > 0 && { id: "skills", label: "Skills" },
    hasDesign && { id: "design", label: "Design" },
    hasContact && { id: "contact", label: "Contact" },
  ].filter((x): x is PortfolioNavLink => Boolean(x));

  const sameAs = [profile.links.linkedin, profile.links.github, profile.links.website].filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    dateModified: resume.meta.notionEditedAt,
    mainEntity: {
      "@type": "Person",
      name: profile.name,
      ...(profile.headline && { jobTitle: profile.headline }),
      ...(profile.email && { email: `mailto:${profile.email}` }),
      ...(profile.location && { homeLocation: { "@type": "Place", name: profile.location } }),
      url: SITE.url,
      ...(profile.avatar && { image: new URL(profile.avatar.src, SITE.url).toString() }),
      ...(sameAs.length > 0 && { sameAs }),
      knowsAbout: resume.skills.flatMap((g) => g.items).slice(0, 20),
      worksFor: resume.work
        .filter((w) => w.period && !w.period.end)
        .map((w) => ({ "@type": "Organization", name: w.company })),
    },
  };

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <PortfolioAppBar name={profile.name} navLinks={nav} />

      <Container component="main" id="main" maxWidth={false} sx={{ maxWidth: 720, pb: 16 }}>
        <Hero profile={profile} resumes={resume.resumes} hasContact={hasContact} />
        {profile.summary && <About summary={profile.summary} />}
        {hasAgents && <Agents agents={resume.agents} />}

        {resume.work.length > 0 && (
          <Section id="work" title="Work experience">
            <Timeline
              items={resume.work.map((w) => ({
                id: w.id,
                title: w.company,
                subtitle: w.title,
                period: w.period ? formatPeriod(w.period, "year") : "",
                location: w.location,
                url: w.url,
                bullets: w.highlights,
                tech: w.tech,
                tag: w.period && w.period.end === null ? "Now" : undefined,
                logo: w.logo,
              }))}
            />
          </Section>
        )}

        {resume.projects.length > 0 && <Projects projects={resume.projects} />}
        {hasDesign && <DesignPortfolio design={resume.design} variant="section" />}
        {resume.skills.length > 0 && <Skills groups={resume.skills} />}

        {resume.education.length > 0 && (
          <Section id="education" title="Education">
            <Timeline
              items={resume.education.map((e, i) => ({
                id: `edu-${i}`,
                title: e.school || e.degree,
                subtitle: e.school ? e.degree : "",
                period: e.period ? formatPeriod(e.period, "year") : "",
                location: e.location,
                bullets: e.notes,
              }))}
              collapsible={false}
            />
          </Section>
        )}

        {resume.languages.length > 0 && <Languages languages={resume.languages} />}
        <BuildPanel meta={resume.meta} />
        {hasContact && <Contact profile={profile} resumes={resume.resumes} />}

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
        sections={nav.filter((n) => ["agents", "work", "projects", "design"].includes(n.id)).map((n) => n.id)}
      />
      <RevealOnScroll />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
};

export default PortfolioPage;
