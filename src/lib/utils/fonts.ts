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
