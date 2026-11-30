"use client";

import { actionMenuDangerClass } from "@/components/action-menu";
import { ConfirmForm } from "@/components/confirm-form";
import { deleteProofPhoto } from "../actions";

const compactDangerClass =
  "inline-flex min-h-10 flex-1 items-center justify-center rounded-lg border border-rose-200 bg-white px-2 text-xs font-semibold text-rose-700 shadow-sm transition hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200 sm:flex-none sm:px-3.5 sm:text-sm";

export function DeleteProofButton({
  id,
  menuItem = false,
  onDeleted,
}: {
  id: string;
  menuItem?: boolean;
  onDeleted?: () => void;
}) {
  return (
    <ConfirmForm
      action={async () => {
        const result = await deleteProofPhoto(id);
        if (!result.error) onDeleted?.();
        return result;
      }}
      title="Hapus foto bukti?"
      message="Foto dihapus dari surat jalan ini dan tidak bisa dikembalikan."
      confirmLabel="Hapus"
      triggerLabel="Hapus"
      triggerClassName={menuItem ? actionMenuDangerClass : compactDangerClass}
      menuItem={menuItem}
    />
  );
}
