import { Box, Button, Typography } from "@mui/material";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import GitHub from "@mui/icons-material/GitHub";
import LinkedIn from "@mui/icons-material/LinkedIn";
import MailOutlined from "@mui/icons-material/MailOutlined";

import type { Profile, ResumeLink } from "@/src/lib/portfolio/resume/types";
import Section from "./Section";

const outlined = { borderColor: "divider" } as const;

const Contact = ({ profile, resumes }: { profile: Profile; resumes: ResumeLink[] }) => (
  <Section id="contact" title="Get in touch" kicker="Contact">
    <Box data-reveal="">
      {profile.contactNote && (
        <Typography sx={{ color: "text.secondary", lineHeight: 1.7, maxWidth: 520, mb: 2.5 }}>{profile.contactNote}</Typography>
      )}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        {profile.email && (
          <Button variant="contained" disableElevation href={`mailto:${profile.email}`} startIcon={<MailOutlined />}>
            {profile.email}
          </Button>
        )}
        {resumes.map((r) => (
          <Button key={r.href} variant="outlined" color="inherit" href={`${r.href}?download=1`} startIcon={<DescriptionOutlined />} sx={outlined}>
            {r.label}
          </Button>
        ))}
        {profile.links.linkedin && (
          <Button variant="outlined" color="inherit" href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" startIcon={<LinkedIn />} sx={outlined}>
            LinkedIn
          </Button>
        )}
        {profile.links.github && (
          <Button variant="outlined" color="inherit" href={profile.links.github} target="_blank" rel="noopener noreferrer" startIcon={<GitHub />} sx={outlined}>
            GitHub
          </Button>
        )}
      </Box>
    </Box>
  </Section>
);

export default Contact;
