"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ActionMenu, actionMenuItemClass } from "@/components/action-menu";
import { secondaryButtonClass, Toast } from "@/components/ui";
import { DeleteProofButton } from "./delete-photo-button";

export type ProofPhotoItem = {
  id: string;
  src: string;
  downloadHref: string;
  label: string;
};

export function ProofGallery({ photos }: { photos: ProofPhotoItem[] }) {
  const [active, setActive] = useState<ProofPhotoItem | null>(null);
  const [mounted, setMounted] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function removed(id: string) {
    setActive((current) => (current?.id === id ? null : current));
    setToast("Foto bukti dihapus.");
  }

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!active) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setActive(null);
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [active]);

  const dialog =
    active && mounted ? (
      <div className="fixed inset-0 z-[60] flex items-end justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:items-center sm:pb-4">
        <button type="button" aria-label="Tutup pratinjau" className="absolute inset-0 bg-slate-900/40" onClick={() => setActive(null)} />
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.label}
          className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-y-auto rounded-xl bg-white shadow-xl"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={active.src} alt={active.label} className="max-h-[60vh] w-full shrink-0 bg-slate-50 object-contain" />
          <div className="flex flex-wrap gap-2 p-4">
            <a href={active.downloadHref} className={`${secondaryButtonClass} min-h-10 flex-1 px-2 sm:flex-none`}>
              Unduh
            </a>
            <DeleteProofButton id={active.id} onDeleted={() => removed(active.id)} />
            <button type="button" className={`${secondaryButtonClass} min-h-10 flex-1 px-2 sm:flex-none`} onClick={() => setActive(null)}>
              Tutup
            </button>
          </div>
        </div>
      </div>
    ) : null;

  return (
    <>
      <ul className="flex flex-wrap gap-2">
        {photos.map((photo) => (
          <li key={photo.id} className="w-24 min-w-0 sm:w-28">
            <button
              type="button"
              className="block h-24 w-24 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel/30 sm:h-28 sm:w-28"
              onClick={() => setActive(photo)}
              aria-label={`Lihat ${photo.label}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.src} alt={photo.label} className="h-full w-full object-cover" />
            </button>
            <div className="mt-1 flex items-center justify-between gap-1">
              <p className="min-w-0 truncate text-xs text-slate-500">{photo.label}</p>
              <ActionMenu label={`Tindakan ${photo.label}`}>
                <a href={photo.downloadHref} role="menuitem" download className={actionMenuItemClass}>
                  Unduh
                </a>
                <DeleteProofButton id={photo.id} menuItem onDeleted={() => removed(photo.id)} />
              </ActionMenu>
            </div>
          </li>
        ))}
      </ul>
      {dialog ? createPortal(dialog, document.body) : null}
      {toast ? createPortal(<Toast message={toast} />, document.body) : null}
    </>
  );
}
