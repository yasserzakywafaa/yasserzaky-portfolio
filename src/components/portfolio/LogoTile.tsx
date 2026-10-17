import { Box } from "@mui/material";
import Image from "next/image";

import { initials } from "./format";

export interface LogoTileProps {
  logo: { src: string; alt: string } | null;
  /** Used for the monogram when there is no logo (omit `fallback` to render nothing instead). */
  name: string;
  width: number;
  height: number;
  fallback?: "monogram" | "none";
}

/**
 * Logo on a light tile in both themes: most logos are dark wordmarks on transparent backgrounds.
 * The /logo/<id> route already normalises size/format, so next/image skips the optimiser (one
 * cached request per logo instead of two, mind the Hobby request cap) but keeps lazy loading + layout.
 */
const LogoTile = ({ logo, name, width, height, fallback = "monogram" }: LogoTileProps) => {
  if (!logo && fallback === "none") return null;
  return (
    <Box
      aria-hidden={logo ? undefined : true}
      sx={{
        position: "relative",
        flex: "none",
        width,
        height,
        borderRadius: "10px",
        border: "1px solid",
        borderColor: "divider",
        overflow: "hidden",
        bgcolor: logo ? "#fff" : "primary.main",
        color: "#fff",
        display: "grid",
        placeItems: "center",
        fontWeight: 700,
        fontSize: Math.round(height * 0.36),
        letterSpacing: "0.02em",
      }}
    >
      {logo ? (
        <Image
          src={logo.src}
          alt={logo.alt}
          fill
          unoptimized
          sizes={`${width}px`}
          style={{ objectFit: "contain", boxSizing: "border-box", padding: Math.max(3, Math.round(height * 0.12)) }}
        />
      ) : (
        initials(name) || "•"
      )}
    </Box>
  );
};

export default LogoTile;
