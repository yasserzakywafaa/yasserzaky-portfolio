"use client";

import { useEffect, useState } from "react";

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

const toRelative = (iso: string) => {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const abs = Math.abs(diff);
  if (abs < 60) return "just now";
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  return rtf.format(Math.round(diff / 86400), "day");
};

/** Server renders nothing; the client fills the relative label after hydration (no mismatch). */
const RelativeTime = ({ iso }: { iso: string }) => {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    // Intentional: "now" differs between server and client, so the label is only computed after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLabel(toRelative(iso));
    const t = window.setInterval(() => setLabel(toRelative(iso)), 60_000);
    return () => window.clearInterval(t);
  }, [iso]);
  return label ? <b>{label} · </b> : null;
};

export default RelativeTime;
