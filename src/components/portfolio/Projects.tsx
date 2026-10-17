import { Box, Link, Typography } from "@mui/material";

import type { ProjectItem } from "@/src/lib/portfolio/resume/types";
import Section from "./Section";
import TechChips from "./TechChips";
import { hostOf } from "./format";

const Projects = ({ projects }: { projects: ProjectItem[] }) => {
  const featured = projects.filter((p) => p.featured);
  const earlier = projects.filter((p) => !p.featured);
  return (
    <Section id="projects" title="Projects" kicker="Selected work">
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
        {featured.map((p) => {
          const host = hostOf(p.url);
          return (
            <Box
              component="article"
              key={p.id}
              data-reveal=""
              sx={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                gap: 1,
                p: 2,
                border: "1px solid",
                borderColor: "divider",
                borderRadius: "12px",
                bgcolor: "background.paper",
                transition: "border-color 160ms ease, transform 160ms ease",
                "&:hover": { borderColor: "primary.main", transform: "translateY(-2px)" },
                "@media (prefers-reduced-motion: reduce)": { "&:hover": { transform: "none" } },
              }}
            >
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 1 }}>
                <Typography component="h3" sx={{ fontWeight: 600, fontSize: "0.9375rem" }}>
                  {p.url ? (
                    <Link href={p.url} target="_blank" rel="noopener noreferrer" underline="none" sx={{ "&::after": { content: '""', position: "absolute", inset: 0 } }}>
                      {p.name}
                    </Link>
                  ) : (
                    p.name
                  )}
                </Typography>
                {host && (
                  <Typography sx={{ fontSize: "0.7rem", color: "text.secondary", whiteSpace: "nowrap" }}>{host} ↗</Typography>
                )}
              </Box>
              <Typography sx={{ fontSize: "0.75rem", color: "primary.main", fontWeight: 500 }}>{p.role}</Typography>
              <Typography
                sx={{ fontSize: "0.8125rem", color: "text.secondary", lineHeight: 1.55, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden", flex: 1 }}
              >
                {p.description}
              </Typography>
              <TechChips items={p.tech} max={3} />
            </Box>
          );
        })}
      </Box>

      {earlier.length > 0 && (
        <Box data-reveal="" sx={{ mt: 3 }}>
          <Typography component="h3" sx={{ fontSize: "0.8125rem", fontWeight: 600, color: "text.secondary", mb: 1 }}>
            Earlier client work
          </Typography>
          <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "flex", flexWrap: "wrap", gap: 1, "& li:last-of-type .sep": { display: "none" } }}>
            {earlier.map((p) => (
              <Box component="li" key={p.id} sx={{ fontSize: "0.8125rem" }}>
                {p.url ? (
                  <Link href={p.url} target="_blank" rel="noopener noreferrer" title={p.description} sx={{ color: "text.secondary", fontWeight: 400 }}>
                    {p.name}
                  </Link>
                ) : (
                  p.name
                )}
                <Box component="span" className="sep" aria-hidden sx={{ color: "text.disabled", ml: 1 }}>/</Box>
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Section>
  );
};

export default Projects;
