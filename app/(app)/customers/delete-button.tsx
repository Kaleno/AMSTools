"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { deleteCustomer } from "./actions";
import { actionMenuDangerClass } from "@/components/action-menu";
import { ConfirmForm, quietDangerClass } from "@/components/confirm-form";
import { secondaryButtonClass } from "@/components/ui";

export function DeleteCustomerButton({
  id,
  disabled,
  menuItem = false,
}: {
  id: string;
  disabled?: boolean;
  menuItem?: boolean;
}) {
  const triggerClassName = menuItem ? actionMenuDangerClass : quietDangerClass;
  if (disabled) {
    return (
      <BlockedDelete
        message="Customer ini sudah punya invoice, jadi tidak bisa dihapus."
        menuItem={menuItem}
        triggerClassName={triggerClassName}
      />
    );
  }
  return (
    <ConfirmForm
      action={deleteCustomer.bind(null, id)}
      title="Hapus customer?"
      message="Customer hilang dari master. Invoice yang sudah tercatat tidak berubah."
      confirmLabel="Hapus"
      triggerLabel="Hapus"
      triggerClassName={triggerClassName}
      menuItem={menuItem}
      successMessage="Customer dihapus."
    />
  );
}

function BlockedDelete({
  message,
  menuItem,
  triggerClassName,
}: {
  message: string;
  menuItem: boolean;
  triggerClassName: string;
}) {
  const [open, setOpen] = useState(false);
  const dialog = open ? (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <button type="button" aria-label="Tutup" className="absolute inset-0 bg-slate-900/40" onClick={() => setOpen(false)} />
      <div role="dialog" aria-modal="true" className="relative w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
        <h2 className="text-base font-semibold text-slate-900">Tidak bisa dihapus</h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-500">{message}</p>
        <div className="mt-5 flex justify-end">
          <button type="button" className={secondaryButtonClass} onClick={() => setOpen(false)}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  ) : null;
  return (
    <>
      <button
        type="button"
        role={menuItem ? "menuitem" : undefined}
        className={triggerClassName}
        onClick={(event) => {
          event.stopPropagation();
          setOpen(true);
        }}
      >
        Hapus
      </button>
      {dialog ? createPortal(dialog, document.body) : null}
    </>
  );
}
