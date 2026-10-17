import { Box, Typography } from "@mui/material";

import type { LanguageItem } from "@/src/lib/portfolio/resume/types";
import Section from "./Section";
import { pixel } from "@/src/lib/portfolio/theme/portfolioTheme";

const Languages = ({ languages }: { languages: LanguageItem[] }) => (
  <Section id="languages" title="Languages">
    <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 1.5 }}>
      {languages.map((l) => (
        <Box component="li" key={l.name} data-reveal="" sx={{ p: 1.75, border: "1px solid", borderColor: pixel.line, borderRadius: 0, bgcolor: "background.paper", boxShadow: pixel.shadow }}>
          <Typography sx={{ fontWeight: 600, fontSize: "0.9375rem" }}>{l.name}</Typography>
          {(l.level > 0 || l.label) && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, mt: 1 }}>
              {l.level > 0 && (
                <Box
                  role="meter"
                  aria-label={`${l.name} proficiency`}
                  aria-valuemin={0}
                  aria-valuemax={5}
                  aria-valuenow={l.level}
                  aria-valuetext={l.label ? `${l.label} (${l.level} of 5)` : `${l.level} of 5`}
                  sx={{ display: "flex", gap: 0.5, flex: 1 }}
                >
                  {Array.from({ length: 5 }, (_, i) => (
                    <Box key={i} sx={{ flex: 1, height: 6, borderRadius: 0, bgcolor: i < l.level ? "primary.main" : "divider" }} />
                  ))}
                </Box>
              )}
              {l.label && (
                <Typography component="span" sx={{ fontSize: "0.75rem", fontWeight: 500, color: "primary.main", whiteSpace: "nowrap" }}>
                  {l.label}
                </Typography>
              )}
            </Box>
          )}
        </Box>
      ))}
    </Box>
  </Section>
);

export default Languages;
