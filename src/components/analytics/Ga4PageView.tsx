"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackGa4PageView } from "@/src/lib/utils/ga4";

const Ga4PageView = () => {
  const pathname = usePathname();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (!pathname) return;

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    trackGa4PageView({
      page_path: pathname,
      page_title: document.title,
      page_location: window.location.href,
    });
  }, [pathname]);

  return null;
};

export default Ga4PageView;
