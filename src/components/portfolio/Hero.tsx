import Image from "next/image";
import { Box, Typography } from "@mui/material";

import type { Profile } from "@/src/lib/portfolio/resume/types";
import TechChips from "./TechChips";

const Hero = ({ profile }: { profile: Profile }) => (
  <Box component="section" id="top" aria-label="Introduction" sx={{ pt: { xs: 5, md: 8 }, scrollMarginTop: 80 }}>
    <Box className="hero-in" sx={{ display: "flex", gap: { xs: 2.5, sm: 4 }, alignItems: { xs: "flex-start", sm: "center" }, justifyContent: "space-between" }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h1" sx={{ mb: 1.25 }}>
          Hi, I&apos;m {profile.firstName}
        </Typography>
        <Typography sx={{ color: "text.secondary", fontSize: { xs: "1rem", md: "1.0625rem" }, lineHeight: 1.55, maxWidth: 480 }}>
          {profile.headline}. 9+ years of React &amp; TypeScript. I build fast Next.js products, design systems and AI-powered web apps. Based in {profile.location}.
        </Typography>

        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 1,
            mt: 2.25,
            px: 1.5,
            py: 0.75,
            borderRadius: 999,
            fontSize: { xs: "0.75rem", sm: "0.8125rem" },
            fontWeight: 600,
            whiteSpace: "nowrap",
            color: "primary.main",
            backgroundColor: "rgba(var(--mui-palette-primary-mainChannel) / 0.1)",
          }}
        >
          <Box component="span" className="status-dot" aria-hidden sx={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "primary.main" }} />
          {profile.status}
        </Box>
      </Box>

      {profile.avatar ? (
        <Box
          sx={{
            flex: "none",
            width: { xs: 84, sm: 116 },
            height: { xs: 84, sm: 116 },
            borderRadius: "50%",
            overflow: "hidden",
            boxShadow: "0 0 0 4px var(--mui-palette-background-default), 0 0 0 5px var(--mui-palette-divider)",
          }}
        >
          <Image src={profile.avatar.src} alt={profile.avatar.alt} width={232} height={232} priority sizes="(max-width: 600px) 84px, 116px" style={{ width: "100%", height: "100%", objectFit: "cover", maxWidth: "none" }} />
        </Box>
      ) : (
        <Box sx={{ flex: "none", width: 96, height: 96, borderRadius: "50%", display: "grid", placeItems: "center", bgcolor: "primary.main", color: "primary.contrastText", fontWeight: 700, fontSize: 30 }}>
          {profile.initials}
        </Box>
      )}
    </Box>

    <Box className="hero-in" sx={{ mt: 2.75, animationDelay: "80ms" }}>
      <TechChips items={profile.focus} />
    </Box>
  </Box>
);

export default Hero;
