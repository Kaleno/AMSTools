"use client";

import { useEffect } from "react";
import { msUntilNextWibMidnight } from "@/lib/datetime";

/**
 * Logs out at the next WIB midnight so an open tab does not keep a stale day session.
 */
export function DaySessionGuard() {
  useEffect(() => {
    const delay = msUntilNextWibMidnight();
    const timer = window.setTimeout(() => {
      void fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" }).finally(() => {
        window.location.assign("/login?reason=day");
      });
    }, delay);
    return () => window.clearTimeout(timer);
  }, []);

  return null;
}
