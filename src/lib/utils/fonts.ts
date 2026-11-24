import LocalFont from "next/font/local";

export const geistFont = LocalFont({
  src: [
    {
      path: "../../../public/fonts/Geist/Geist-VariableFont_wght.woff2", // same Geist variable font, woff2 (69 KB vs 169 KB TTF)
      weight: "100 900",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-geist",
});

/**
 * Cairo (SIL OFL, public/fonts/Cairo/LICENSE), Arabic subset only, variable weight: used by the Arabic
 * (dir="rtl") blocks on /design. Latin glyphs fall back to Geist.
 */
export const arabicFont = LocalFont({
  src: [{ path: "../../../public/fonts/Cairo/cairo-arabic-wght-normal.woff2", weight: "200 1000", style: "normal" }],
  display: "swap",
  variable: "--font-arabic",
  preload: false,
});
