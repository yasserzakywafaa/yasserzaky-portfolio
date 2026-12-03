"use client";

import { Children, useEffect, useState, type ReactNode } from "react";
import { Box, IconButton } from "@mui/material";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";
import type { Swiper as SwiperClass } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, FreeMode, Keyboard, Mousewheel } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";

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
  "&.Mui-disabled": { opacity: 0.35, boxShadow: "none", color: "text.primary", borderColor: pixel.line },
} as const;

type Edges = { start: boolean; end: boolean; locked: boolean };

export interface CardCarouselProps {
  children: ReactNode;
  /** Accessible name of the carousel (usually the section title). */
  label: string;
  /** Cards stacked per slide (a column); 2 shows a two-row carousel. */
  rows?: number;
  /** Slide width: a share of the viewport on phones, fixed px from `sm` up. */
  slideWidth?: { xs: string; sm: number };
}

/**
 * Horizontal Swiper carousel for server-rendered cards (AI agents, projects). The cards themselves are server-rendered (children);
 * this island only adds swiping (touch, drag, trackpad), arrow buttons and arrow-key navigation. Before hydration the slides are
 * already laid out in a row at their final width (no layout shift). The arrows drive the Swiper instance
 * directly, are disabled at either end, and hide when every card fits (`watchOverflow`). Slides move
 * instantly under `prefers-reduced-motion`. With `rows` > 1 the cards are grouped into columns (one per
 * slide), so a long list scrolls sideways instead of making the page tall.
 */
const CardCarousel = ({ children, label, rows = 1, slideWidth = { xs: "86%", sm: 312 } }: CardCarouselProps) => {
  const [swiper, setSwiper] = useState<SwiperClass | null>(null);
  const [edges, setEdges] = useState<Edges>({ start: true, end: false, locked: false });
  const [speed, setSpeed] = useState(400);

  useEffect(() => {
    // matchMedia exists only in the browser; read it after hydration so server and client HTML match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setSpeed(0);
  }, []);

  useEffect(() => {
    if (!swiper) return;
    const sync = () => setEdges({ start: swiper.isBeginning, end: swiper.isEnd, locked: swiper.isLocked });
    const events = ["slideChange", "progress", "resize", "lock", "unlock", "afterInit"] as const;
    events.forEach((e) => swiper.on(e, sync));
    sync();
    return () => events.forEach((e) => swiper.off(e, sync));
  }, [swiper]);

  const cards = Children.toArray(children);
  const slides =
    rows > 1
      ? Array.from({ length: Math.ceil(cards.length / rows) }, (_, i) => (
          <Box key={i} sx={{ display: "grid", gridTemplateRows: `repeat(${rows}, 1fr)`, gap: "14px" }}>
            {cards.slice(i * rows, i * rows + rows)}
          </Box>
        ))
      : cards;

  return (
    <Box
      sx={{
        position: "relative",
        // Room for the cards' hard offset shadow inside the clipped Swiper viewport.
        "& .swiper": { pt: "2px", pb: "8px", pl: "2px", pr: "8px", mx: "-2px" },
        // Equal-height cards: the wrapper stretches every slide to the tallest one, and each card fills its slide.
        "& .swiper-wrapper": { alignItems: "stretch" },
        "& .swiper-slide": { width: slideWidth, height: "auto", display: "flex" },
        "& .swiper-slide > *": { flex: 1, minWidth: 0 },
      }}
    >
      <Swiper
        modules={[Keyboard, A11y, Mousewheel, FreeMode]}
        slidesPerView="auto"
        spaceBetween={14}
        speed={speed}
        watchOverflow
        grabCursor
        keyboard={{ enabled: true, onlyInViewport: true }}
        // Trackpad / horizontal wheel: two-finger swipes move the cards; vertical wheel still scrolls the page
        // (forceToAxis). Free mode makes wheel scrolling continuous instead of one slide per gesture; sticky
        // snaps to the nearest card when it stops.
        mousewheel={{ forceToAxis: true, releaseOnEdges: true }}
        // No momentum glide under reduced motion (speed 0 also makes the sticky snap instant).
        freeMode={{ enabled: true, sticky: true, momentum: speed > 0, momentumBounce: false }}
        a11y={{ containerMessage: label, itemRoleDescriptionMessage: rows > 1 ? "group of cards" : "card", slideLabelMessage: "{{index}} of {{slidesLength}}" }}
        onSwiper={setSwiper}
      >
        {slides.map((slide, i) => (
          <SwiperSlide key={(slide as { key?: string | null }).key ?? i}>{slide}</SwiperSlide>
        ))}
      </Swiper>
      {!edges.locked && (
        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 1.25 }}>
          <IconButton aria-label="Previous cards" disabled={edges.start} onClick={() => swiper?.slidePrev()} sx={navButtonSx}>
            <ChevronLeft fontSize="small" />
          </IconButton>
          <IconButton aria-label="Next cards" disabled={edges.end} onClick={() => swiper?.slideNext()} sx={navButtonSx}>
            <ChevronRight fontSize="small" />
          </IconButton>
        </Box>
      )}
    </Box>
  );
};

export default CardCarousel;
