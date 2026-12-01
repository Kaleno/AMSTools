"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Toast } from "@/components/ui";

/**
 * Reads ?notice= from the URL only after mount so server/client HTML matches
 * (avoids useSearchParams Suspense hydration noise in the app shell).
 */
export function NoticeToast() {
  const pathname = usePathname();
  const router = useRouter();
  const [visible, setVisible] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const notice = params.get("notice");
    if (!notice) return;
    setVisible(notice);
    params.delete("notice");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [pathname, router]);

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(null), 3200);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;
  return <Toast message={visible} />;
}
