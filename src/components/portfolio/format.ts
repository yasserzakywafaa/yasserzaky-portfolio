import type { YearMonth } from "@/src/lib/portfolio/resume/types";

const monthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

const monthOnly = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });

export const formatPeriod = ({ start, end }: YearMonth, style: "month" | "year" = "month") => {
  const s = new Date(start);
  const e = end ? new Date(end) : null;
  // Short stints inside one year read better as "Jan – Jun 2017" than "2017 – 2017".
  if (style === "year" && e && s.getUTCFullYear() === e.getUTCFullYear()) {
    return `${monthOnly.format(s)} – ${monthOnly.format(e)} ${e.getUTCFullYear()}`;
  }
  const f = (iso: string) =>
    style === "year" ? String(new Date(iso).getUTCFullYear()) : monthYear.format(new Date(iso));
  return `${f(start)} – ${end ? f(end) : "Present"}`;
};

export const formatLisbon = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Lisbon",
  }).format(new Date(iso)) + " (Lisbon)";

export const hostOf = (url: string | null) => {
  if (!url) return null;
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return null;
  }
};

export const initials = (name: string) =>
  name
    .replace(/\(.*?\)/g, "")
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
