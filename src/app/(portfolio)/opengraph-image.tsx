import { ImageResponse } from "next/og";

export const alt = "Yasser Zaky · Senior Frontend Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Satori cannot parse the variable Geist TTF; uses the built-in sans until a static Geist weight is added.
const OgImage = async () => {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#000", color: "#ededed" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color: "#3CC6CF" }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: "#3CC6CF" }} />
          Open to Senior / Staff Frontend roles
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: -3 }}>Yasser Zaky</div>
          <div style={{ fontSize: 40, color: "#a1a1a1", marginTop: 12 }}>Senior Frontend Engineer · Next.js · Design Systems</div>
        </div>
        <div style={{ fontSize: 24, color: "#a1a1a1" }}>yasserzaky.com</div>
      </div>
    ),
    { ...size },
  );
};

export default OgImage;
