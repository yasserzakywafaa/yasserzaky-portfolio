import AboutPageContent from "./aboutPageContent";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description:
    "About this Next.js API boilerplate and what it includes out of the box.",
};

const AboutPage = () => {
  return <AboutPageContent />;
};

export default AboutPage;
