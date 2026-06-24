import MainPageContent from "./pageContent";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Next.js API Boilerplate",
  description:
    "A neutral Next.js starter with MUI, server actions, and OpenRouter-powered AI requests.",
};

const MainPage = () => {
  return <MainPageContent />;
};

export default MainPage;
