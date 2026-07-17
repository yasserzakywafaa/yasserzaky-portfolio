import "server-only";

import { google } from "googleapis";
import nodeMailer from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport";

import serverConfig from "../config";
import { contactEmailAdmin } from "./templates/contactEmailAdmin";
import { contactEmailUser } from "./templates/contactEmailUser";

export type EmailTemplateName = keyof typeof emailTemplates;

export interface SendEmailOptions {
  to: string;
  subject: string;
  templateName: EmailTemplateName;
  templateData: Record<string, string>;
  from?: string;
  replyTo?: string;
}

const emailTemplates = {
  contactEmailAdmin,
  contactEmailUser,
} as const;

const oAuth2Client = new google.auth.OAuth2(
  serverConfig.GMAIL_CLIENT_ID,
  serverConfig.GMAIL_CLIENT_SECRET,
);

oAuth2Client.setCredentials({
  refresh_token: serverConfig.GMAIL_REFRESH_TOKEN,
});

const escapeHtml = (text: string): string => {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m] || m);
};

const replaceTemplateVariables = (
  template: string,
  data: Record<string, string>,
): string => {
  const fieldsToEscape = ["name", "email", "subject", "message"];

  let result = template;
  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;

    const stringValue = String(value);
    const escapedValue = fieldsToEscape.includes(key)
      ? escapeHtml(stringValue)
      : stringValue;

    result = result.replace(new RegExp(`{{${key}}}`, "g"), escapedValue);
  }

  return result;
};

export const compileTemplate = (
  templateName: EmailTemplateName,
  data: Record<string, string>,
): string => {
  const templateSource = emailTemplates[templateName];
  if (!templateSource) {
    throw new Error(`Template "${templateName}" not found`);
  }

  let html = replaceTemplateVariables(templateSource, data);

  // Replace cid:logo with a hosted image URL for email client compatibility
  // (same approach as swissli; override via templateData.logoUrl when available)
  const logoUrl = data.logoUrl || `${serverConfig.APP_URL}/icons/favicon.svg`;
  html = html.replace(/src="cid:logo"/g, `src="${logoUrl}"`);

  return html;
};

export const sendEmail = async (options: SendEmailOptions): Promise<void> => {
  const { to, subject, templateName, templateData, from, replyTo } = options;

  if (
    !serverConfig.GMAIL_SENDER ||
    !serverConfig.GMAIL_CLIENT_ID ||
    !serverConfig.GMAIL_CLIENT_SECRET ||
    !serverConfig.GMAIL_REFRESH_TOKEN
  ) {
    throw new Error(
      "Gmail OAuth is not configured (GMAIL_SENDER, GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN)",
    );
  }

  const html = compileTemplate(templateName, templateData);
  const { token: accessToken } = await oAuth2Client.getAccessToken();
  if (!accessToken) {
    throw new Error("Failed to get Gmail access token");
  }

  const transporter = nodeMailer.createTransport({
    service: "gmail",
    auth: {
      type: "OAuth2",
      user: serverConfig.GMAIL_SENDER,
      clientId: serverConfig.GMAIL_CLIENT_ID,
      clientSecret: serverConfig.GMAIL_CLIENT_SECRET,
      refreshToken: serverConfig.GMAIL_REFRESH_TOKEN,
      accessToken,
    },
  } as SMTPTransport.Options);

  await transporter.sendMail({
    from: from || serverConfig.GMAIL_SENDER,
    to,
    subject,
    html,
    ...(replyTo ? { replyTo } : {}),
  });
};
