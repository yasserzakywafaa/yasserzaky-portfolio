import Image from "next/image";
import { Box, Button, Typography } from "@mui/material";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import MailOutlined from "@mui/icons-material/MailOutlined";

import { DecodeText } from "@yasserzakywafaa/client-core/web/motion";

import type { Profile, ResumeLink } from "@/src/lib/portfolio/resume/types";
import PixelField from "./PixelField";
import PixelPortrait from "./PixelPortrait";
import TechChips from "./TechChips";
import { pixel } from "@/src/lib/portfolio/theme/portfolioTheme";

export interface HeroProps {
  profile: Profile;
  resumes: ResumeLink[];
  /** Whether the page has a #contact section for the secondary "Contact" button to jump to. */
  hasContact: boolean;
}

const Hero = ({ profile, resumes, hasContact }: HeroProps) => {
  const [primary, ...more] = resumes;
  return (
    // `isolation` gives the pixel field (z-index -1) its own stacking context behind the hero content.
    <Box component="section" id="top" aria-label="Introduction" sx={{ position: "relative", isolation: "isolate", pt: { xs: 5, md: 8 }, scrollMarginTop: 80 }}>
      <PixelField />
      <Box className="hero-in" sx={{ display: "flex", gap: { xs: 2.5, sm: 4 }, alignItems: { xs: "flex-start", sm: "center" }, justifyContent: "space-between" }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h1" sx={{ mb: 1.25 }}>
            <DecodeText text={`Hi, I'm ${profile.firstName}`} />
          </Typography>
          {profile.headline && (
            <Typography component="p" sx={{ color: "primary.main", fontWeight: 600, fontSize: { xs: "1.0625rem", md: "1.125rem" }, lineHeight: 1.45, maxWidth: 480 }}>
              {profile.headline}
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

        </Box>

        {profile.avatar && (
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
            {/* The <img> is server-rendered (LCP unchanged); PixelPortrait only paints a canvas over it. */}
            <PixelPortrait>
              <Image src={profile.avatar.src} alt={profile.avatar.alt} width={232} height={232} priority unoptimized style={{ width: "100%", height: "100%", objectFit: "cover", maxWidth: "none" }} />
            </PixelPortrait>
          </Box>
        )}
      </Box>

      {(primary || hasContact) && (
        <Box className="hero-in" sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5, mt: 2.5, animationDelay: "40ms" }}>
          {primary && (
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
          )}
          {/* Plain in-page anchor: works without JS; smooth scrolling comes from CSS and is off for reduced motion. */}
          {hasContact && (
            <Button variant="outlined" href="#contact" startIcon={<MailOutlined />} sx={{ px: 2.25 }}>
              Contact
            </Button>
          )}
          {more.map((r) => (
            <Button key={r.href} variant="text" href={r.href} target="_blank" rel="noopener">
              {r.label}
            </Button>
          ))}
        </Box>
      )}

      {profile.focus.length > 0 && (
        <Box className="hero-in" sx={{ mt: 2.75, animationDelay: "80ms" }}>
          <TechChips items={profile.focus} />
        </Box>
      )}
    </Box>
  );
};

export default Hero;
