import "server-only";

import serverConfig from "../config";
import type { ContactFormPayload } from "../types/baseData";
import { sendEmail } from "./sendEmail";

export const sendContactEmails = async (
  payload: ContactFormPayload,
): Promise<void> => {
  const adminEmail = serverConfig.GMAIL_FORWARD_TO;
  if (!adminEmail) {
    throw new Error(
      "Email configuration error: GMAIL_FORWARD_TO is not configured",
    );
  }

  const siteName = serverConfig.APP_TITLE;
  const appUrl = serverConfig.APP_URL;
  const submittedAt = new Date().toLocaleString();
  const year = String(new Date().getFullYear());

  const templateData = {
    name: payload.name,
    email: payload.email,
    subject: payload.subject,
    message: payload.message,
    siteName,
    appUrl,
    submittedAt,
    year,
  };

  await Promise.all([
    sendEmail({
      to: adminEmail,
      subject: `Contact Form: ${payload.subject}`,
      templateName: "contactEmailAdmin",
      templateData,
      from: `"${siteName}" <${serverConfig.GMAIL_SENDER}>`,
      replyTo: payload.email,
    }),
    sendEmail({
      to: payload.email,
      subject: `Thank you for contacting ${siteName}`,
      templateName: "contactEmailUser",
      templateData,
      from: `"${siteName}" <${serverConfig.GMAIL_SENDER}>`,
    }),
  ]);
};
