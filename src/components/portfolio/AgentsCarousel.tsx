"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { Box, IconButton } from "@mui/material";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard, Navigation } from "swiper/modules";
import "swiper/css";

import { pixel, pixelHover } from "@/src/lib/portfolio/theme/portfolioTheme";

const navButtonSx = {
  width: 36,
  height: 36,
  color: "text.primary",
  bgcolor: "background.paper",
  border: "1px solid",
  borderColor: pixel.line,
  boxShadow: pixel.shadowSm,
  ...pixelHover,
  "&:hover": { ...pixelHover["&:hover"], bgcolor: "background.paper" },
  "&.is-disabled": { opacity: 0.35, pointerEvents: "none", boxShadow: "none" },
} as const;

/**
 * Horizontal Swiper carousel for the agent cards. The cards themselves are server-rendered (children);
 * this island only adds swiping, arrow buttons and arrow-key navigation. Before hydration the slides are
 * already laid out in a row at their final width (no layout shift), and the arrows hide themselves when
 * every card fits (`watchOverflow`). Slides animate instantly under `prefers-reduced-motion`.
 */
const AgentsCarousel = ({ children, label }: { children: ReactNode; label: string }) => {
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const [speed, setSpeed] = useState(400);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setSpeed(0);
  }, []);

  const slides = Children.toArray(children);

  return (
    <Box
      sx={{
        position: "relative",
        // Room for the cards' hard offset shadow inside the clipped Swiper viewport.
        "& .swiper": { pt: "2px", pb: "8px", pl: "2px", pr: "8px", mx: "-2px" },
        "& .swiper-slide": { width: { xs: "86%", sm: 312 }, height: "auto" },
        "& .is-locked": { display: "none" },
      }}
    >
      <Swiper
        modules={[Navigation, Keyboard, A11y]}
        slidesPerView="auto"
        spaceBetween={14}
        speed={speed}
        watchOverflow
        grabCursor
        keyboard={{ enabled: true, onlyInViewport: true }}
        navigation={{ addIcons: false, disabledClass: "is-disabled", lockClass: "is-locked" }}
        onBeforeInit={(swiper) => {
          // The buttons live outside the Swiper element; hand them over before navigation initialises.
          const nav = swiper.params.navigation;
          if (nav && typeof nav === "object") {
            nav.prevEl = prevRef.current;
            nav.nextEl = nextRef.current;
          }
        }}
        a11y={{ containerMessage: label, itemRoleDescriptionMessage: "card", slideLabelMessage: "{{index}} of {{slidesLength}}" }}
      >
        {slides.map((slide, i) => (
          <SwiperSlide key={(slide as { key?: string | null }).key ?? i}>{slide}</SwiperSlide>
        ))}
      </Swiper>
      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 1.25 }}>
        <IconButton ref={prevRef} aria-label="Previous cards" sx={navButtonSx}>
          <ChevronLeft fontSize="small" />
        </IconButton>
        <IconButton ref={nextRef} aria-label="Next cards" sx={navButtonSx}>
          <ChevronRight fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );
};

export default AgentsCarousel;
