"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "../../lib/analytics/alpineiq";

export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/age-gate") {
      return;
    }

    track("page_view", { path: pathname });
  }, [pathname]);

  return null;
}
