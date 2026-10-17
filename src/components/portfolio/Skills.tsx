import { Box, Typography } from "@mui/material";

import type { SkillGroup } from "@/src/lib/portfolio/resume/types";
import Section from "./Section";
import TechChips from "./TechChips";

const Skills = ({ groups }: { groups: SkillGroup[] }) => (
  <Section id="skills" title="Skills">
    <Box component="dl" sx={{ m: 0, display: "grid", gap: 1.75 }}>
      {groups.map((g) => (
        <Box key={g.label} data-reveal="" sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "170px 1fr" }, gap: { xs: 0.75, sm: 2 }, alignItems: "baseline" }}>
          <Typography component="dt" sx={{ fontSize: "0.8125rem", fontWeight: 600 }}>
            {g.label}
          </Typography>
          <Box component="dd" sx={{ m: 0 }}>
            <TechChips items={g.items} />
          </Box>
        </Box>
      ))}
    </Box>
  </Section>
);

export default Skills;
