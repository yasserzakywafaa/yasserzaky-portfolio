import { Box, Typography } from "@mui/material";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import GitHub from "@mui/icons-material/GitHub";
import LanguageOutlined from "@mui/icons-material/LanguageOutlined";
import LinkedIn from "@mui/icons-material/LinkedIn";
import MailOutlined from "@mui/icons-material/MailOutlined";
import PlaceOutlined from "@mui/icons-material/PlaceOutlined";

import type { Profile, ResumeLink } from "@/src/lib/portfolio/resume/types";
import { monoFamily, pixel, pixelHover } from "@/src/lib/portfolio/theme/portfolioTheme";
import Section from "./Section";

interface ContactRow {
  key: string;
  label: string;
  value: string;
  href: string;
  icon: React.ReactNode;
  external?: boolean;
}

const srOnly = { position: "absolute", width: "1px", height: "1px", p: 0, m: "-1px", overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: 0 } as const;

/** "linkedin.com/in/x" from "https://www.linkedin.com/in/x/" */
const prettyUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");

/** Every row comes from Notion (via getResume); a value Notion doesn't have is simply not rendered. */
const contactRows = (profile: Profile, resumes: ResumeLink[]): ContactRow[] => {
  const rows: (ContactRow | false)[] = [
    !!profile.email && {
      key: "email",
      label: "Email",
      value: profile.email,
      href: `mailto:${profile.email}`,
      icon: <MailOutlined fontSize="small" />,
    },
    !!profile.location && {
      key: "location",
      label: "Location",
      value: profile.location,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile.location)}`,
      icon: <PlaceOutlined fontSize="small" />,
      external: true,
    },
    !!profile.links.linkedin && {
      key: "linkedin",
      label: "LinkedIn",
      value: prettyUrl(profile.links.linkedin),
      href: profile.links.linkedin,
      icon: <LinkedIn fontSize="small" />,
      external: true,
    },
    !!profile.links.github && {
      key: "github",
      label: "GitHub",
      value: prettyUrl(profile.links.github),
      href: profile.links.github,
      icon: <GitHub fontSize="small" />,
      external: true,
    },
    !!profile.links.website && {
      key: "website",
      label: "Website",
      value: prettyUrl(profile.links.website),
      href: profile.links.website,
      icon: <LanguageOutlined fontSize="small" />,
      external: true,
    },
    ...resumes.map((r) => ({
      key: `resume-${r.href}`,
      label: "Resume",
      value: `${r.label} · PDF`,
      href: `${r.href}?download=1`,
      icon: <DescriptionOutlined fontSize="small" />,
    })),
  ];
  return rows.filter((r): r is ContactRow => Boolean(r));
};

const Contact = ({ profile, resumes }: { profile: Profile; resumes: ResumeLink[] }) => {
  const rows = contactRows(profile, resumes);
  return (
    <Section id="contact" title="Get in touch" kicker="Contact">
      <Box data-reveal="">
        {profile.contactNote && (
          <Typography sx={{ color: "text.secondary", lineHeight: 1.7, maxWidth: 520, mb: 2.5 }}>{profile.contactNote}</Typography>
        )}
        <Box
          component="ul"
          aria-label="Contact details"
          sx={{
            listStyle: "none",
            m: 0,
            p: 0,
            border: "1px solid",
            borderColor: pixel.line,
            borderRadius: 0,
            boxShadow: pixel.shadow,
            bgcolor: "background.paper",
            maxWidth: 520,
          }}
        >
          {rows.map((r, i) => (
            <Box component="li" key={r.key} sx={{ borderTop: i ? "1px solid" : 0, borderColor: "divider" }}>
              <Box
                component="a"
                href={r.href}
                {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                sx={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  gap: 1.75,
                  px: 2,
                  py: 1.5,
                  color: "text.primary",
                  textDecoration: "none",
                  minWidth: 0,
                  "&:hover .contact-value": { textDecoration: "underline", textUnderlineOffset: "3px" },
                  "&:focus-visible": { outlineOffset: "-2px" },
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    flex: "none",
                    width: 34,
                    height: 34,
                    display: "grid",
                    placeItems: "center",
                    bgcolor: pixel.fill,
                    color: pixel.onFill,
                    border: "1px solid",
                    borderColor: pixel.line,
                    boxShadow: pixel.shadowSm,
                    ...pixelHover,
                  }}
                >
                  {r.icon}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Box component="span" sx={{ display: "block", fontFamily: monoFamily, fontSize: "0.7rem", letterSpacing: "0.06em", textTransform: "uppercase", color: "text.secondary" }}>
                    {r.label}
                  </Box>
                  <Box component="span" className="contact-value" sx={{ display: "block", fontWeight: 500, overflowWrap: "anywhere" }}>
                    {r.value}
                  </Box>
                  {r.external && <Box component="span" sx={srOnly}>(opens in a new tab)</Box>}
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </Section>
  );
};

export default Contact;
