"use client";

import { useEffect } from "react";

/** NFR-08: perpanjang batas idle sesi selama tab masih terbuka dan aktif. */
const REFRESH_INTERVAL_MS = 15 * 60 * 1000;

export function SessionKeeper() {
  useEffect(() => {
    const ping = () => {
      if (document.visibilityState === "visible") {
        void fetch("/api/auth/refresh", { method: "POST" }).catch(() => undefined);
      }
    };
    const timer = window.setInterval(ping, REFRESH_INTERVAL_MS);
    document.addEventListener("visibilitychange", ping);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", ping);
    };
  }, []);

  return null;
}
