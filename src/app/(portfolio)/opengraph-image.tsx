import { ImageResponse } from "next/og";

import { getResume } from "@/src/lib/portfolio/resume/getResume";
import { SITE } from "@/src/lib/portfolio/site";

export const alt = "Portfolio preview card";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 3600;

// Satori cannot parse the variable Geist TTF; uses the built-in sans until a static Geist weight is added.
const OgImage = async () => {
  const { profile } = await getResume();
  const host = new URL(SITE.url).host;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#000", color: "#ededed" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color: "#3CC6CF" }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: "#3CC6CF" }} />
          {profile.status ?? profile.location}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: -3 }}>{profile.name}</div>
          {profile.headline && <div style={{ fontSize: 40, color: "#a1a1a1", marginTop: 12 }}>{profile.headline}</div>}
        </div>
        <div style={{ fontSize: 24, color: "#a1a1a1" }}>{host}</div>
      </div>
    ),
    { ...size },
  );
};

export default OgImage;
