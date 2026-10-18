import { unstable_rethrow } from "next/navigation";
import { ImageResponse } from "next/og";

import { isBuildPhase } from "@/src/lib/portfolio/buildPhase";
import { getResume } from "@/src/lib/portfolio/resume/getResume";
import { PIXEL_MARK_SVG } from "@/src/lib/portfolio/pixelMark";
import { SITE } from "@/src/lib/portfolio/site";

export const alt = "Portfolio preview card";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 60;

// Satori cannot parse the variable Geist TTF; uses the built-in sans until a static Geist weight is added.
/**
 * Name, headline and status come from Notion (ISR 60 s like the page). If Notion is down at runtime the
 * last good card stays; only at build (no copy yet) does it fall back to site chrome (YZ mark + host),
 * never a hardcoded name.
 */
const OgImage = async () => {
  let profile: Awaited<ReturnType<typeof getResume>>["profile"] | null = null;
  try {
    profile = (await getResume()).profile;
  } catch (error) {
    unstable_rethrow(error);
    if (!isBuildPhase()) throw error; // runtime: keep the last good card
  }
  const host = new URL(SITE.url).host;
  // Same pixel "YZ" mark as the favicon (app/icon.svg), drawn crisp at 8x.
  const iconSrc = `data:image/svg+xml;base64,${Buffer.from(PIXEL_MARK_SVG).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#000", color: "#ededed", position: "relative", borderBottom: "16px solid #FDB94D" }}>
        <div style={{ position: "absolute", top: 72, right: 72, display: "flex" }}>
          <div style={{ position: "absolute", top: 10, left: 10, width: 128, height: 128, background: "rgba(253, 185, 77, 0.42)" }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={iconSrc} width={128} height={128} alt="" style={{ position: "relative" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color: "#FDB94D" }}>
          <div style={{ width: 14, height: 14, background: "#FDB94D" }} />
          {profile?.status ?? profile?.location}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: -3 }}>{profile?.name ?? host}</div>
          {profile?.headline && <div style={{ fontSize: 40, color: "#a1a1a1", marginTop: 12 }}>{profile.headline}</div>}
        </div>
        <div style={{ fontSize: 24, color: "#a1a1a1" }}>{host}</div>
      </div>
    ),
    { ...size },
  );
};

export default OgImage;
