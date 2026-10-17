import { Box, Typography } from "@mui/material";

export interface SectionProps {
  id: string;
  title: string;
  kicker?: string;
  children: React.ReactNode;
}

const Section = ({ id, title, kicker, children }: SectionProps) => (
  <Box component="section" id={id} aria-labelledby={`${id}-title`} sx={{ mt: { xs: 6, md: 7 }, scrollMarginTop: 80 }}>
    <Box data-reveal="" sx={{ mb: 2 }}>
      {kicker && (
        <Typography
          component="p"
          sx={{ fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "primary.main", mb: 0.5 }}
        >
          {kicker}
        </Typography>
      )}
      <Typography id={`${id}-title`} variant="h2" sx={{ fontSize: "1.25rem", letterSpacing: "-0.02em" }}>
        {title}
      </Typography>
    </Box>
    {children}
  </Box>
);

export default Section;
