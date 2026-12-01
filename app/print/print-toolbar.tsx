"use client";

import Link from "next/link";
import { primaryButtonClass } from "@/components/ui";

export function PrintToolbar({ backHref }: { backHref: string }) {
  return (
    <div className="no-print mb-3 flex min-w-0 items-center justify-between gap-3 rounded-lg border border-steel-border bg-white px-3 py-2.5 sm:mb-4 sm:px-4 sm:py-3">
      <Link href={backHref} className="min-h-10 inline-flex shrink-0 items-center text-sm font-medium text-steel hover:text-steel-dark">
        ← Kembali
      </Link>
      <button type="button" onClick={() => window.print()} className={`${primaryButtonClass} min-h-10 px-4`}>
        Cetak
      </button>
    </div>
  );
}
