import Image from "next/image";
import { Box, Button, Typography } from "@mui/material";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";

import type { Profile, ResumeLink } from "@/src/lib/portfolio/resume/types";
import TechChips from "./TechChips";
import { pixel } from "@/src/lib/portfolio/theme/portfolioTheme";

const Hero = ({ profile, resumes }: { profile: Profile; resumes: ResumeLink[] }) => {
  const tagline = [profile.headline, profile.location].filter(Boolean).join(" · ");
  const [primary, ...more] = resumes;
  return (
    <Box component="section" id="top" aria-label="Introduction" sx={{ pt: { xs: 5, md: 8 }, scrollMarginTop: 80 }}>
      <Box className="hero-in" sx={{ display: "flex", gap: { xs: 2.5, sm: 4 }, alignItems: { xs: "flex-start", sm: "center" }, justifyContent: "space-between" }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h1" sx={{ mb: 1.25 }}>
            Hi, I&apos;m {profile.firstName}
          </Typography>
          {tagline && (
            <Typography sx={{ color: "text.secondary", fontSize: { xs: "1rem", md: "1.0625rem" }, lineHeight: 1.55, maxWidth: 480 }}>
              {tagline}
            </Typography>
          )}

          {profile.status && (
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 1,
                mt: 2.25,
                px: 1.5,
                py: 0.75,
                borderRadius: 0,
                fontSize: { xs: "0.75rem", sm: "0.8125rem" },
                fontWeight: 600,
                color: pixel.onFill,
                backgroundColor: pixel.fill,
                border: "1px solid",
                borderColor: pixel.line,
                boxShadow: pixel.shadowSm,
              }}
            >
              <Box component="span" className="status-dot" aria-hidden sx={{ width: 8, height: 8, borderRadius: 0, backgroundColor: "currentColor" }} />
              {profile.status}
            </Box>
          )}

          {primary && (
            <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5, mt: 2.5 }}>
              <Button
                variant="contained"
                disableElevation
                href={primary.href}
                target="_blank"
                rel="noopener"
                startIcon={<DescriptionOutlined />}
                sx={{ px: 2.25 }}
              >
                {primary.label}
              </Button>
              {more.map((r) => (
                <Button key={r.href} variant="text" href={r.href} target="_blank" rel="noopener">
                  {r.label}
                </Button>
              ))}
            </Box>
          )}
        </Box>

        {profile.avatar ? (
          <Box
            sx={{
              flex: "none",
              width: { xs: 84, sm: 116 },
              height: { xs: 84, sm: 116 },
              borderRadius: 0,
              overflow: "hidden",
              border: "1px solid",
              borderColor: pixel.line,
              boxShadow: pixel.shadow,
            }}
          >
            <Image src={profile.avatar.src} alt={profile.avatar.alt} width={232} height={232} priority sizes="(max-width: 600px) 84px, 116px" style={{ width: "100%", height: "100%", objectFit: "cover", maxWidth: "none" }} />
          </Box>
        ) : (
          profile.initials && (
            <Box aria-hidden sx={{ flex: "none", width: { xs: 84, sm: 116 }, height: { xs: 84, sm: 116 }, borderRadius: 0, border: "1px solid", borderColor: pixel.line, boxShadow: pixel.shadow, display: "grid", placeItems: "center", bgcolor: pixel.fill, color: pixel.onFill, fontWeight: 700, fontSize: 30 }}>
              {profile.initials}
            </Box>
          )
        )}
      </Box>

      {profile.focus.length > 0 && (
        <Box className="hero-in" sx={{ mt: 2.75, animationDelay: "80ms" }}>
          <TechChips items={profile.focus} />
        </Box>
      )}
    </Box>
  );
};

export default Hero;
