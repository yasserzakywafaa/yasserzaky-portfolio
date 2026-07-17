import TermsAndConditionsPageContent from "./termsAndConditionsPageContent";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description:
    "Please read these terms and conditions carefully before using our Service.",
  robots: { index: false, follow: false },
};

const TermsAndConditionsPage = () => {
  return <TermsAndConditionsPageContent />;
};

export default TermsAndConditionsPage;
