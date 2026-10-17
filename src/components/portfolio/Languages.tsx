import { Box, Typography } from "@mui/material";

import type { LanguageItem } from "@/src/lib/portfolio/resume/types";
import Section from "./Section";

const Languages = ({ languages }: { languages: LanguageItem[] }) => (
  <Section id="languages" title="Languages">
    <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 1.5 }}>
      {languages.map((l) => (
        <Box component="li" key={l.name} data-reveal="" sx={{ p: 1.75, border: "1px solid", borderColor: "divider", borderRadius: "12px", bgcolor: "background.paper" }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <Typography sx={{ fontWeight: 600, fontSize: "0.9375rem" }}>{l.name}</Typography>
            {l.label && <Typography sx={{ fontSize: "0.75rem", color: "text.secondary" }}>{l.label}</Typography>}
          </Box>
          {l.level > 0 && (
          <Box role="meter" aria-label={`${l.name} proficiency`} aria-valuemin={0} aria-valuemax={5} aria-valuenow={l.level} sx={{ display: "flex", gap: 0.5, mt: 1.25 }}>
            {Array.from({ length: 5 }, (_, i) => (
              <Box key={i} sx={{ flex: 1, height: 4, borderRadius: 2, bgcolor: i < l.level ? "primary.main" : "divider" }} />
            ))}
          </Box>
          )}
        </Box>
      ))}
    </Box>
  </Section>
);

export default Languages;
