import { readFile } from "node:fs/promises";
import path from "node:path";

import { unstable_rethrow } from "next/navigation";
import { ImageResponse } from "next/og";

import { isBuildPhase } from "@/src/lib/portfolio/buildPhase";
import { getResume } from "@/src/lib/portfolio/resume/getResume";
import { PIXEL_MARK_SVG } from "@/src/lib/portfolio/pixelMark";
import { SITE } from "@/src/lib/portfolio/site";

export const alt = "Design portfolio preview card";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 60;

/**
 * Static Cairo Bold (Arabic subset, WOFF): satori needs a static TTF/WOFF to shape Arabic. Satori has no
 * bidi algorithm (multi-word Arabic comes out in LTR word order), so the card only uses the single word
 * «العربية»; the Arabic intro lives on the page itself.
 */
const cairo = () => readFile(path.join(process.cwd(), "public/fonts/Cairo/cairo-arabic-700-normal.woff"));

/**
 * Same chrome as the home card (black, CV yellow, pixel YZ mark). Title, sample count and products come
 * from Notion (ISR 60 s); at build without Notion it falls back to site chrome only.
 */
const DesignOgImage = async () => {
  let data: Awaited<ReturnType<typeof getResume>> | null = null;
  try {
    data = await getResume();
  } catch (error) {
    unstable_rethrow(error);
    if (!isBuildPhase()) throw error;
  }
  const host = new URL(SITE.url).host;
  const section = data?.design.section ?? null;
  const count = data?.design.samples.length ?? 0;
  const products = [...new Set(data?.design.samples.map((s) => s.product).filter(Boolean) ?? [])];
  const iconSrc = `data:image/svg+xml;base64,${Buffer.from(PIXEL_MARK_SVG).toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#000", color: "#ededed", position: "relative", borderBottom: "16px solid #FDB94D" }}>
        <div style={{ position: "absolute", top: 72, right: 72, display: "flex" }}>
          <div style={{ position: "absolute", top: 10, left: 10, width: 112, height: 112, background: "rgba(253, 185, 77, 0.42)" }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={iconSrc} width={112} height={112} alt="" style={{ position: "relative" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color: "#FDB94D" }}>
          <div style={{ width: 14, height: 14, background: "#FDB94D" }} />
          {count > 0 ? `${count} bilingual samples${products.length ? ` · ${products.join(" · ")}` : ""}` : "EN + AR (RTL)"}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 88, fontWeight: 700, letterSpacing: -3 }}>{section?.title ?? host}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 24, fontSize: 40, color: "#ededed" }}>
            <span>English</span>
            <span style={{ color: "#FDB94D" }}>+</span>
            <span style={{ fontFamily: "Cairo", fontSize: 44 }}>العربية</span>
            <span style={{ fontSize: 28, color: "#a1a1a1", marginLeft: 8 }}>right-to-left</span>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#a1a1a1" }}>
          <span>{data?.profile.name ?? host}</span>
          <span>{host}/design</span>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Cairo", data: await cairo(), weight: 700, style: "normal" }] },
  );
};

export default DesignOgImage;
