import LocalFont from "next/font/local";

export const geistFont = LocalFont({
  src: [
    {
      path: "../../../public/fonts/Geist/Geist-VariableFont_wght.ttf",
      weight: "100 900",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-geist",
});
