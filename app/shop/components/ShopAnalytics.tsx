"use client";

import { useEffect } from "react";
import { track } from "../../../lib/analytics/alpineiq";

export default function ShopAnalytics() {
  useEffect(() => {
    track("menu_enter", { path: "/shop" });
  }, []);

  return null;
}
