"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { Menu, X } from "lucide-react";
import { LANDING_NAV } from "@/lib/landing-content";
import { WhatsAppIcon } from "./whatsapp-icon";

export function LandingMobileNav({ waHref }: { waHref: string | null }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const menuId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  const panel =
    open && mounted
      ? createPortal(
          <div
            id={menuId}
            className="fixed inset-x-0 bottom-0 top-14 z-[60] flex flex-col overflow-y-auto bg-steel-dark px-4 py-4 shadow-lg lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
          >
            <ul className="space-y-1">
              {LANDING_NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
              <Link
                href="/login"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-white/35 px-4 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                onClick={() => setOpen(false)}
              >
                Login
              </Link>
              {waHref ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-steel-dark hover:bg-steel-tint"
                  onClick={() => setOpen(false)}
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Chat WhatsApp
                </a>
              ) : null}
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="flex items-center lg:hidden">
      <button
        type="button"
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/35 text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? "Tutup menu" : "Buka menu"}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X className="h-5 w-5" strokeWidth={1.75} /> : <Menu className="h-5 w-5" strokeWidth={1.75} />}
      </button>
      {panel}
    </div>
  );
}
