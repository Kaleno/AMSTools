"use client";

import { MessageCircle } from "lucide-react";
import { waHref } from "@/lib/phone";

export function WhatsAppLink({ phone, pic, compact }: { phone?: string | null; pic?: string | null; compact?: boolean }) {
  const href = phone ? waHref(phone) : null;
  const label = `Chat WhatsApp ${pic || phone || ""}`.trim();
  if (compact) {
    if (!href || !phone) return null;
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        title={label}
        onClick={(event) => event.stopPropagation()}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-steel-tint text-steel-dark"
      >
        <MessageCircle className="h-4 w-4" />
      </a>
    );
  }
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className="text-xs text-slate-500">{pic || "PIC belum diisi"}</span>
      {href && phone ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          onClick={(event) => event.stopPropagation()}
          className="inline-flex items-center rounded-md bg-steel-tint px-2 py-1 text-xs font-semibold text-steel-dark hover:bg-steel/10"
        >
          WhatsApp {phone}
        </a>
      ) : (
        <span className="text-xs text-slate-400">Nomor belum diisi</span>
      )}
    </div>
  );
}
