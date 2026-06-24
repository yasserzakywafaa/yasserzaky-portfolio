import AiChatDemo from "./AiChatDemo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Demo",
  description:
    "A minimal example of calling an OpenRouter-powered chat completion through a Next.js server action.",
};

const AiDemoPage = () => {
  return <AiChatDemo />;
};

export default AiDemoPage;
