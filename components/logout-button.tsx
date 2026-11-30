"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    if ("serviceWorker" in navigator) {
      const message = { type: "LOGOUT" };
      navigator.serviceWorker.controller?.postMessage(message);
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        registration?.active?.postMessage(message);
      } catch {
        /* the logout response still sends Clear-Site-Data */
      }
    }
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={pending}
      className={className ?? "rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"}
    >
      {pending ? "Keluar..." : "Keluar"}
    </button>
  );
}
