import { Typography } from "@mui/material";
import Section from "./Section";

const About = ({ summary }: { summary: string }) => (
  <Section id="about" title="About">
    <Typography data-reveal="" sx={{ color: "text.secondary", lineHeight: 1.7 }}>
      {summary}
    </Typography>
  </Section>
);

export default About;
