"use client";

import { WhatsAppIcon } from "@/components/landing/whatsapp-icon";
import { waHref } from "@/lib/phone";

export function WhatsAppLink({
  phone,
  pic,
  compact,
}: {
  phone?: string | null;
  pic?: string | null;
  compact?: boolean;
}) {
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
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#25D366]/15 text-[#128C7E] hover:bg-[#25D366]/25"
      >
        <WhatsAppIcon className="h-4 w-4" />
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
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366]/15 text-[#128C7E] hover:bg-[#25D366]/25"
        >
          <WhatsAppIcon className="h-4 w-4" />
        </a>
      ) : (
        <span className="text-xs text-slate-400">Nomor belum diisi</span>
      )}
    </div>
  );
}
