import PrivacyPolicyPageContent from "./privacyPolicyPageContent";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "This Privacy Policy describes our policies and procedures on the collection, use, and disclosure of your information when you use the Service.",
  robots: { index: false, follow: false },
};

const PrivacyPolicyPage = () => {
  return <PrivacyPolicyPageContent />;
};

export default PrivacyPolicyPage;
