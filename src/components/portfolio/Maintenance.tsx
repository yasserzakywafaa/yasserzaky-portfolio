import { Box, Button, Typography } from "@mui/material";

/**
 * "Under maintenance" screen, shown when Notion (the only content source) is unreachable: by
 * /maintenance (503) and by the (portfolio) error boundary. Pure UI chrome: no contact details,
 * since every piece of content (email included) lives in Notion, which is down at this point.
 */
const css = `
.mt-svg { color: var(--mui-palette-text-primary); }
.mt-swing { transform-origin: 196px 46px; animation: mt-swing 3.2s ease-in-out infinite; }
.mt-gear { transform-origin: 252px 174px; animation: mt-spin 9s linear infinite; }
.mt-gear-sm { transform-origin: 280px 150px; animation: mt-spin-rev 6s linear infinite; }
.mt-blink { animation: mt-blink 2.4s ease-in-out infinite; }
.mt-blink.d2 { animation-delay: .8s; } .mt-blink.d3 { animation-delay: 1.6s; }
.mt-float { animation: mt-float 4s ease-in-out infinite; }
@keyframes mt-swing { 0%,100% { transform: rotate(-5deg) } 50% { transform: rotate(5deg) } }
@keyframes mt-spin { to { transform: rotate(360deg) } }
@keyframes mt-spin-rev { to { transform: rotate(-360deg) } }
@keyframes mt-blink { 0%,100% { opacity: .15 } 50% { opacity: 1 } }
@keyframes mt-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-4px) } }
@media (prefers-reduced-motion: reduce) {
  .mt-swing, .mt-gear, .mt-gear-sm, .mt-blink, .mt-float { animation: none; }
}
`;

const gearPath = (cx: number, cy: number, r: number, teeth: number) => {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (Math.PI * i) / teeth;
    const rr = i % 2 === 0 ? r : r * 0.78;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
};

const Illustration = () => (
  <svg className="mt-svg" viewBox="0 0 320 230" width="100%" role="img" aria-label="A small crane placing the last block on a web page" style={{ maxWidth: 360 }}>
    <style>{css}</style>
    {/* browser window */}
    <g className="mt-float">
      <rect x="24" y="60" width="210" height="150" fill="var(--mui-palette-background-paper)" stroke="var(--mui-palette-divider)" strokeWidth="2" />
      <path d="M24 86h210" stroke="var(--mui-palette-divider)" strokeWidth="2" />
      {[42, 56, 70].map((x) => (
        <circle key={x} cx={x} cy="73" r="4" fill="var(--mui-palette-divider)" />
      ))}
      {/* page skeleton */}
      <rect x="44" y="104" width="96" height="10" fill="currentColor" opacity=".85" />
      <rect x="44" y="122" width="150" height="6" fill="currentColor" opacity=".18" />
      <rect x="44" y="134" width="128" height="6" fill="currentColor" opacity=".18" />
      {/* stacked blocks */}
      <rect x="44" y="160" width="40" height="30" fill="var(--mui-palette-primary-main)" />
      <rect x="90" y="160" width="40" height="30" fill="var(--mui-palette-primary-main)" opacity=".55" />
      <rect x="136" y="160" width="40" height="30" fill="none" stroke="var(--mui-palette-primary-main)" strokeWidth="2" strokeDasharray="5 4" />
    </g>
    {/* crane */}
    <path d="M300 214V30M300 30H150M300 30l-34 34M300 62h-30" stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".75" />
    <rect x="286" y="206" width="28" height="10" fill="currentColor" opacity=".75" />
    <g className="mt-swing">
      <path d="M196 30v50" stroke="currentColor" strokeWidth="1.5" opacity=".6" />
      <rect x="176" y="80" width="40" height="30" fill="var(--mui-palette-primary-main)" />
      <path d="M186 95h20" stroke="var(--mui-palette-primary-contrastText)" strokeWidth="2.5" strokeLinecap="round" />
    </g>
    {/* gears */}
    <g className="mt-gear">
      <path d={gearPath(252, 174, 22, 10)} fill="var(--mui-palette-primary-main)" opacity=".9" />
      <circle cx="252" cy="174" r="7" fill="var(--mui-palette-background-default)" />
    </g>
    <g className="mt-gear-sm">
      <path d={gearPath(280, 150, 12, 8)} fill="currentColor" opacity=".35" />
      <circle cx="280" cy="150" r="4" fill="var(--mui-palette-background-default)" />
    </g>
    {/* sparkles */}
    <g fill="var(--mui-palette-primary-main)">
      <path className="mt-blink" d="M120 30l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
      <path className="mt-blink d2" d="M60 36l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
      <path className="mt-blink d3" d="M240 100l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
    </g>
  </svg>
);

export interface MaintenanceProps {
  /** Client-side retry (error boundary reset). */
  onRetry?: () => void;
  /** Plain link retry (server-rendered /maintenance page). */
  retryHref?: string;
}

const Maintenance = ({ onRetry, retryHref }: MaintenanceProps) => (
  <Box
    component="main"
    sx={{ minHeight: "100dvh", display: "grid", placeItems: "center", px: 3, py: 6, textAlign: "center" }}
  >
    <Box sx={{ maxWidth: 440, display: "grid", justifyItems: "center", gap: 2 }}>
      <Illustration />
      <Typography sx={{ fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "primary.main" }}>
        Under maintenance
      </Typography>
      <Typography variant="h1" sx={{ fontSize: { xs: "1.75rem", sm: "2.125rem" } }}>
        Putting the last blocks in place
      </Typography>
      <Typography sx={{ color: "text.secondary", lineHeight: 1.65 }}>
        The website is being updated right now. Please check back in a few minutes.
      </Typography>
      {onRetry ? (
        <Button variant="contained" disableElevation onClick={onRetry} sx={{ mt: 1 }}>
          Try again
        </Button>
      ) : retryHref ? (
        <Button variant="contained" disableElevation href={retryHref} sx={{ mt: 1 }}>
          Try again
        </Button>
      ) : null}
    </Box>
  </Box>
);

export default Maintenance;
