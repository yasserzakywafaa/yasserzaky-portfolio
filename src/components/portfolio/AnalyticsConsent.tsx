"use client";

import { useEffect, useState } from "react";
import { Box, Button, Typography } from "@mui/material";

import { ANALYTICS_CONSENT_KEY, type AnalyticsConsent as Choice } from "@/src/lib/analytics/consent";
import { pixel } from "@/src/lib/portfolio/theme/portfolioTheme";

/** `window.gtag`, typed loosely: client-core's global type only covers "config" | "event" | "js". */
const gtag = (...args: unknown[]) => (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.(...args);

const readChoice = (): Choice | null => {
  try {
    const v = window.localStorage.getItem(ANALYTICS_CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
};

/**
 * Small consent bar for GA4 analytics cookies (EU visitors). Shown once, until the visitor chooses.
 * Rendered only when analytics are on (production with a measurement id). The default (denied) is set
 * before gtag.js loads by the root layout; this bar only sends the `consent update`.
 */
const AnalyticsConsent = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(readChoice() === null);
  }, []);

  const choose = (choice: Choice) => {
    try {
      window.localStorage.setItem(ANALYTICS_CONSENT_KEY, choice);
    } catch {
      // Private mode / blocked storage: apply for this visit only.
    }
    gtag("consent", "update", { analytics_storage: choice });
    setOpen(false);
  };

  if (!open) return null;

  return (
    <Box
      role="region"
      aria-label="Analytics cookies"
      sx={{
        position: "fixed",
        zIndex: (t) => t.zIndex.snackbar,
        left: { xs: 16, sm: "auto" },
        right: 16,
        // Above the bottom dock.
        bottom: "calc(84px + env(safe-area-inset-bottom))",
        maxWidth: { sm: 360 },
        p: 1.75,
        display: "grid",
        gap: 1.25,
        bgcolor: "background.paper",
        border: "1px solid",
        borderColor: pixel.line,
        borderRadius: 0,
        boxShadow: pixel.shadow,
      }}
    >
      <Typography sx={{ fontSize: "0.8125rem", lineHeight: 1.5, color: "text.secondary" }}>
        I use Google Analytics to see how many people visit. May it set analytics cookies? No ads, no tracking across sites.
      </Typography>
      <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
        <Button size="small" variant="outlined" color="inherit" onClick={() => choose("denied")} sx={{ borderRadius: 0 }}>
          Decline
        </Button>
        <Button size="small" variant="contained" onClick={() => choose("granted")} sx={{ borderRadius: 0, boxShadow: pixel.shadowSm }}>
          Accept
        </Button>
      </Box>
    </Box>
  );
};

export default AnalyticsConsent;
