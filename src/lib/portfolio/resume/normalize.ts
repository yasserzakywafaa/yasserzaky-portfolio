/**
 * Pure helpers that turn raw Notion values into clean strings.
 * Kept framework-free so they can be unit tested (Vitest) and reused by the live Notion source.
 */

// Leading emoji/pictographs (incl. ZWJ sequences, skin tones, variation selectors), then spaces.
const LEADING_EMOJI =
  /^(?:[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f\u20e3]|[\u{1F1E6}-\u{1F1FF}])+\s*/u;

export const stripEmoji = (value: string | null | undefined): string =>
  (value ?? "")
    .replace(LEADING_EMOJI, "")
    .replace(/(\w)\(/g, "$1 (") // "University(CCC)" -> "University (CCC)"
    .trim();

export const normalizeUrl = (value: string | null | undefined): string | null => {
  const clean = stripEmoji(value);
  if (!clean) return null;
  return /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
};

/** "📍Porto - Portugal" -> "Porto, Portugal"; "📍Vienna Austria" -> "Vienna, Austria" */
export const normalizeLocation = (value: string): string => {
  const clean = stripEmoji(value);
  if (clean.includes(" - ")) return clean.replace(" - ", ", ");
  const parts = clean.split(" ");
  return parts.length === 2 ? `${parts[0]}, ${parts[1]}` : clean;
};

const TECH_ALIASES: Record<string, string> = {
  Conflunece: "Confluence",
  Typescript: "TypeScript",
  Javascript: "JavaScript",
  NodeJS: "Node.js",
  NextJS: "Next.js",
  "ChatGPT API": "OpenAI API",
};

export const normalizeTech = (tags: string[]): string[] =>
  Array.from(new Set(tags.map((t) => TECH_ALIASES[t] ?? t)));

/** "⭐⭐⭐⭐⭐" -> 5 */
export const starsToLevel = (stars: string): number =>
  Array.from(stars).filter((c) => c === "⭐").length;

/** Notion skills bullets: "**Group**: a, b<br>Group2: c" -> [{label, items}] */
export const parseSkillLines = (lines: string[]) =>
  lines
    .flatMap((line) => line.split(/<br\s*\/?>|\n/i))
    .map((line) => line.replace(/\*\*/g, "").trim())
    .filter(Boolean)
    .filter((line) => line.includes(":"))
    .map((line) => {
      const idx = line.indexOf(":");
      const label = line.slice(0, idx).trim();
      const items = line
        .slice(idx + 1)
        .replace(/\.$/, "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      return { label, items };
    });

export const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
