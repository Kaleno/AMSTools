"use client";

import { MessageCircle } from "lucide-react";
import { waHref } from "@/lib/phone";

export function WhatsAppLink({ phone, pic }: { phone?: string | null; pic?: string | null }) {
  const href = phone ? waHref(phone) : null;
  if (!href || !phone) {
    return <span className="inline-flex min-h-10 items-center text-sm text-slate-400">Nomor belum diisi</span>;
  }
  const who = pic?.trim() || phone;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`WhatsApp ${who}`}
      onClick={(event) => event.stopPropagation()}
      className="inline-flex min-h-10 max-w-full min-w-0 items-center gap-2 rounded-lg bg-steel-tint px-3 text-sm font-semibold text-steel-dark hover:bg-steel/10"
    >
      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0 truncate">WhatsApp {phone}</span>
    </a>
  );
}
