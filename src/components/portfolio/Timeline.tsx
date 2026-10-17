import { Box, Link, Typography } from "@mui/material";

import LogoTile from "./LogoTile";
import TechChips from "./TechChips";
import { hostOf, initials } from "./format";
import { pixel } from "@/src/lib/portfolio/theme/portfolioTheme";

export interface TimelineEntry {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  location?: string;
  url?: string | null;
  bullets?: string[];
  tech?: string[];
  tag?: string;
  logo?: { src: string; alt: string } | null;
}

const LOGO = { width: 56, height: 40 };

/**
 * Magic UI "resume card": avatar, name/role, dates; expands (native <details>, no JS) to show highlights.
 * avatar="logo": real logos only. A row without one shows no avatar, but keeps the text column aligned
 * with its siblings (empty gutter) when any row in the list has a logo. avatar="initials": circle monogram.
 */
const Timeline = ({
  items,
  avatar = "initials",
}: {
  items: TimelineEntry[];
  avatar?: "initials" | "logo";
}) => {
  const gutter =
    avatar === "initials" ? 40 : items.some((it) => it.logo) ? LOGO.width : 0;
  return (
    <Box component="ol" sx={{ listStyle: "none", p: 0, m: 0 }}>
      {items.map((it) => {
        const expandable = Boolean(it.bullets?.length || it.tech?.length);
        const host = hostOf(it.url ?? null);
        const header = (
          <Box
            sx={{ display: "flex", gap: 1.5, alignItems: "center", py: 1.25 }}
          >
            {avatar === "logo" ? (
              it.logo ? (
                <LogoTile
                  logo={it.logo}
                  name={it.title}
                  {...LOGO}
                  fallback="none"
                />
              ) : (
                gutter > 0 && (
                  <Box aria-hidden sx={{ flex: "none", width: gutter }} />
                )
              )
            ) : (
              <Box
                aria-hidden
                sx={{
                  flex: "none",
                  width: 40,
                  height: 40,
                  borderRadius: 0,
                  border: "1px solid",
                  borderColor: pixel.line,
                  boxShadow: pixel.shadowSm,
                  bgcolor: "background.paper",
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 700,
                  fontSize: "0.75rem",
                  letterSpacing: "0.02em",
                }}
              >
                {initials(it.title)}
              </Box>
            )}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                component="h3"
                sx={{
                  fontWeight: 600,
                  fontSize: "0.9375rem",
                  lineHeight: 1.3,
                  "& > span": { ml: 0.75, verticalAlign: "1px" },
                }}
              >
                {it.title}
                {it.tag && (
                  <Box
                    component="span"
                    sx={{
                      display: "inline-block",
                      fontSize: "0.65rem",
                      fontWeight: 600,
                      px: 0.75,
                      py: 0.25,
                      borderRadius: 0,
                      color: pixel.onFill,
                      bgcolor: pixel.fill,
                      border: "1px solid",
                      borderColor: pixel.line,
                      boxShadow: pixel.shadowSm,
                    }}
                  >
                    {it.tag}
                  </Box>
                )}
                {expandable && (
                  <Box
                    component="span"
                    className="chev"
                    aria-hidden
                    sx={{
                      display: "inline-block",
                      color: "text.secondary",
                      fontSize: "0.8rem",
                      transition: "transform 160ms ease",
                    }}
                  >
                    ›
                  </Box>
                )}
              </Typography>
              <Typography
                sx={{
                  color: "text.secondary",
                  fontSize: "0.8125rem",
                  lineHeight: 1.4,
                  mt: 0.25,
                }}
              >
                {it.subtitle}
              </Typography>
            </Box>
            <Typography
              sx={{
                color: "text.secondary",
                fontSize: "0.75rem",
                whiteSpace: "nowrap",
                textAlign: "right",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {it.period}
            </Typography>
          </Box>
        );

        return (
          <Box
            component="li"
            key={it.id}
            data-reveal=""
            sx={{ borderBottom: "1px solid", borderColor: "divider" }}
          >
            {expandable ? (
              <Box
                component="details"
                sx={{
                  "& > summary": {
                    listStyle: "none",
                    cursor: "pointer",
                    borderRadius: 0,
                  },
                  "& > summary::-webkit-details-marker": { display: "none" },
                  "& > summary:hover h3": { color: "primary.main" },
                  "&[open] .chev": { transform: "rotate(90deg)" },
                }}
              >
                <Box component="summary">{header}</Box>
                <Box
                  sx={{
                    pl: { xs: 0, sm: gutter ? `${gutter + 12}px` : 0 },
                    pb: 2,
                  }}
                >
                  {(it.location || host) && (
                    <Typography
                      sx={{
                        fontSize: "0.75rem",
                        color: "text.secondary",
                        mb: 1,
                      }}
                    >
                      {it.location}
                      {it.location && host ? " · " : ""}
                      {host && it.url && (
                        <Link
                          href={it.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{ color: "text.secondary" }}
                        >
                          {host} ↗
                        </Link>
                      )}
                    </Typography>
                  )}
                  {it.bullets && it.bullets.length > 0 && (
                    <Box
                      component="ul"
                      sx={{
                        m: 0,
                        mb: 1.5,
                        pl: 2.25,
                        color: "text.secondary",
                        fontSize: "0.875rem",
                        lineHeight: 1.6,
                        "& li": { mb: 0.5 },
                      }}
                    >
                      {it.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </Box>
                  )}
                  {it.tech && <TechChips items={it.tech} />}
                </Box>
              </Box>
            ) : (
              header
            )}
          </Box>
        );
      })}
    </Box>
  );
};

export default Timeline;
