import { Box } from "@mui/material";
import { monoFamily, pixel } from "@/src/lib/portfolio/theme/portfolioTheme";

const TechChips = ({ items, max }: { items: string[]; max?: number }) => {
  const shown = max ? items.slice(0, max) : items;
  const rest = max ? items.length - shown.length : 0;
  return (
    <Box component="ul" sx={{ display: "flex", flexWrap: "wrap", columnGap: 1, rowGap: 1, listStyle: "none", p: 0, m: 0 }}>
      {shown.map((t) => (
        <Box
          component="li"
          key={t}
          sx={{
            fontFamily: monoFamily,
            fontSize: "0.72rem",
            lineHeight: 1,
            px: 1,
            py: 0.6,
            border: "1px solid",
            borderColor: pixel.line,
            borderRadius: 0,
            boxShadow: pixel.shadowSm,
            bgcolor: "background.default",
            color: "text.secondary",
            whiteSpace: "nowrap",
          }}
        >
          {t}
        </Box>
      ))}
      {rest > 0 && (
        <Box component="li" sx={{ fontFamily: monoFamily, fontSize: "0.72rem", px: 0.5, py: 0.6, lineHeight: 1, color: "text.secondary" }}>
          +{rest}
        </Box>
      )}
    </Box>
  );
};

export default TechChips;
