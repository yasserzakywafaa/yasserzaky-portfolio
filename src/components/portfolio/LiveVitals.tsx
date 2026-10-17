"use client";

import { useEffect, useState } from "react";

type Vitals = { lcp?: number; cls?: number; inp?: number; ttfb?: number };

const fmtMs = (v?: number) => (v === undefined ? "…" : v >= 1000 ? `${(v / 1000).toFixed(2)}s` : `${Math.round(v)}ms`);

/** Reads the visitor's own Core Web Vitals from the browser's PerformanceObserver. Nothing is sent anywhere. */
const LiveVitals = () => {
  const [v, setV] = useState<Vitals>({});

  useEffect(() => {
    const observers: PerformanceObserver[] = [];
    const observe = (type: string, cb: (list: PerformanceObserverEntryList) => void, extra: object = {}) => {
      try {
        const po = new PerformanceObserver(cb);
        po.observe({ type, buffered: true, ...extra } as PerformanceObserverInit);
        observers.push(po);
      } catch {
        /* unsupported entry type */
      }
    };

    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (nav) setV((p) => ({ ...p, ttfb: nav.responseStart }));

    observe("largest-contentful-paint", (list) => {
      const last = list.getEntries().at(-1);
      if (last) setV((p) => ({ ...p, lcp: last.startTime }));
    });

    let cls = 0;
    setV((p) => ({ ...p, cls: 0 }));
    observe("layout-shift", (list) => {
      for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
        if (!e.hadRecentInput) cls += e.value;
      }
      setV((p) => ({ ...p, cls }));
    });

    observe(
      "event",
      (list) => {
        const max = Math.max(...list.getEntries().map((e) => e.duration));
        setV((p) => ({ ...p, inp: Math.max(p.inp ?? 0, max) }));
      },
      { durationThreshold: 16 },
    );

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <span>
      <b>{fmtMs(v.lcp)}</b> · {v.inp === undefined ? "tap anything" : fmtMs(v.inp)} · {v.cls === undefined ? "…" : v.cls.toFixed(2)}
    </span>
  );
};

export default LiveVitals;
