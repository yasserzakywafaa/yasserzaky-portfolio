import ContactPageContent from "./contactPageContent";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with us. Send a message and we'll get back to you soon.",
};

const ContactPage = () => {
  return <ContactPageContent />;
};

export default ContactPage;
