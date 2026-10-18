import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { ProjectItem } from "@/src/lib/portfolio/resume/types";
import LogoTile from "../LogoTile";
import Projects from "../Projects";
import Timeline, { type TimelineEntry } from "../Timeline";

/** Visible text only (tags stripped): an initials tile would show up as a stray "LU"/"BC". */
const visibleText = (html: string) => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
const tiles = (html: string) => (html.match(/data-logo-tile/g) ?? []).length;

const education: TimelineEntry[] = [
  { id: "edu-0", title: "Limkokwing University", subtitle: "BSc Software Engineering", period: "2010 – 2014" },
  { id: "edu-1", title: "Bright College", subtitle: "Diploma", period: "2008 – 2010" },
];

describe("no initials tiles anywhere (real logos or nothing)", () => {
  it("LogoTile renders nothing without a logo and an <img> with one", () => {
    expect(renderToStaticMarkup(<LogoTile logo={null} width={56} height={40} />)).toBe("");
    const html = renderToStaticMarkup(<LogoTile logo={{ src: "/logo/abc?v=1", alt: "Acme logo" }} width={56} height={40} />);
    expect(html).toContain("<img");
    expect(html).toContain('alt="Acme logo"');
  });

  it("education rows without logos: no avatar, no letter tile, no empty gutter", () => {
    const html = renderToStaticMarkup(<Timeline items={education} />);
    expect(tiles(html)).toBe(0);
    expect(visibleText(html)).not.toMatch(/\b(LU|BC)\b/);
    expect(html).not.toContain('aria-hidden="true"'); // no spacer gutter when no row has a logo
    expect(visibleText(html)).toContain("Limkokwing University");
  });

  it("mixed rows: logo row gets a tile, logo-less row gets only an aligned spacer", () => {
    const html = renderToStaticMarkup(
      <Timeline items={[{ ...education[0]!, logo: { src: "/logo/lu?v=1", alt: "LU logo" } }, education[1]!]} />,
    );
    expect(tiles(html)).toBe(1);
    expect(visibleText(html)).not.toMatch(/\bBC\b/);
  });

  it("project cards without an icon render no tile and no monogram", () => {
    const base: ProjectItem = { id: "p", name: "Center for Content Creation", role: "Frontend", description: "", url: null, tech: [], featured: false, icon: null };
    const html = renderToStaticMarkup(
      <Projects projects={[{ ...base, id: "f", featured: true, name: "Magic Grant" }, base, { ...base, id: "i", name: "Iconic", icon: { src: "/logo/i?v=1", alt: "Iconic logo" } }]} />,
    );
    expect(tiles(html)).toBe(1);
    expect(visibleText(html)).not.toMatch(/\b(CF|CC|MG)\b/);
  });
});

describe("education is static (never collapsible)", () => {
  const rows: TimelineEntry[] = [
    { ...education[0]!, location: "Cyberjaya, Malaysia", bullets: ["First class honours"] },
    education[1]!,
  ];

  it("collapsible={false}: no <details>/<summary>, no chevron, notes and location always in the markup", () => {
    const html = renderToStaticMarkup(<Timeline items={rows} collapsible={false} />);
    expect(html).not.toMatch(/<details|<summary/);
    expect(html).not.toContain("chev");
    expect(visibleText(html)).toContain("First class honours");
    expect(visibleText(html)).toContain("Cyberjaya, Malaysia");
    expect(visibleText(html)).toContain("BSc Software Engineering");
    expect(visibleText(html)).toContain("2010 – 2014");
  });

  it("work rows keep the expandable <details> behaviour by default", () => {
    const html = renderToStaticMarkup(<Timeline items={rows} />);
    expect(html).toContain("<details");
    expect(html).toContain("chev");
  });
});
