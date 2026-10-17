import { Box, Button, Typography } from "@mui/material";
import GitHub from "@mui/icons-material/GitHub";
import LinkedIn from "@mui/icons-material/LinkedIn";
import MailOutlined from "@mui/icons-material/MailOutlined";

import type { Profile } from "@/src/lib/portfolio/resume/types";
import Section from "./Section";

const Contact = ({ profile }: { profile: Profile }) => (
  <Section id="contact" title="Get in touch" kicker="Contact">
    <Box data-reveal="">
      <Typography sx={{ color: "text.secondary", lineHeight: 1.7, maxWidth: 520 }}>
        I&apos;m open to Senior and Staff Frontend roles (remote or Portugal-based). The fastest way to reach me is email; I usually reply within a day.
      </Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 2.5 }}>
        <Button variant="contained" disableElevation href={`mailto:${profile.email}`} startIcon={<MailOutlined />}>
          {profile.email}
        </Button>
        <Button variant="outlined" color="inherit" href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" startIcon={<LinkedIn />} sx={{ borderColor: "divider" }}>
          LinkedIn
        </Button>
        <Button variant="outlined" color="inherit" href={profile.links.github} target="_blank" rel="noopener noreferrer" startIcon={<GitHub />} sx={{ borderColor: "divider" }}>
          GitHub
        </Button>
      </Box>
    </Box>
  </Section>
);

export default Contact;
