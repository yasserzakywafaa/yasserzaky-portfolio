import { Box } from "@mui/material";
import Image from "next/image";

import { pixel } from "@/src/lib/portfolio/theme/portfolioTheme";

export interface LogoTileProps {
  /** No logo -> renders nothing: no avatar, never an initials/monogram tile. */
  logo: { src: string; alt: string } | null;
  width: number;
  height: number;
}

/**
 * Logo on a light tile in both themes: most logos are dark wordmarks on transparent backgrounds.
 * The /logo/<id> route already normalises size/format, so next/image skips the optimiser (one
 * cached request per logo instead of two, mind the Hobby request cap) but keeps lazy loading + layout.
 */
const LogoTile = ({ logo, width, height }: LogoTileProps) => {
  if (!logo) return null;
  return (
    <Box
      data-logo-tile=""
      sx={{
        position: "relative",
        flex: "none",
        width,
        height,
        borderRadius: 0,
        border: "1px solid",
        borderColor: pixel.line,
        boxShadow: height >= 60 ? pixel.shadow : pixel.shadowSm,
        overflow: "hidden",
        bgcolor: "#fff",
      }}
    >
      <Image
        src={logo.src}
        alt={logo.alt}
        fill
        unoptimized
        sizes={`${width}px`}
        style={{ objectFit: "contain", boxSizing: "border-box", padding: Math.max(3, Math.round(height * 0.12)) }}
      />
    </Box>
  );
};

export default LogoTile;
