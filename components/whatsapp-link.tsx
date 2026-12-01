"use client";

import { waHref } from "@/lib/phone";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.99.57 3.84 1.56 5.44L2 22l4.89-1.61a9.9 9.9 0 0 0 5.15 1.42h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm0 17.95h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.1 1.02 1.04-3.02-.2-.31a8.1 8.1 0 0 1-1.24-4.33c0-4.5 3.69-8.16 8.24-8.16 4.54 0 8.23 3.66 8.23 8.16 0 4.5-3.69 8.17-8.23 8.17zm4.52-6.12c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.56.12-.16.25-.64.8-.78.96-.14.16-.29.18-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.42h-.48c-.16 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.16 1.75 2.67 4.24 3.74 1.49.64 2.08.7 2.83.59.46-.07 1.46-.6 1.67-1.17.21-.58.21-1.07.14-1.17-.06-.11-.23-.18-.48-.31z" />
    </svg>
  );
}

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
