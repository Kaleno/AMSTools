"use client";

import { toggleAdminActive } from "./actions";
import { actionMenuDangerClass, actionMenuItemClass } from "@/components/action-menu";
import { ConfirmForm } from "@/components/confirm-form";

export function ToggleAdminButton({
  adminId,
  isActive,
  menuItem = false,
}: {
  adminId: string;
  isActive: boolean;
  menuItem?: boolean;
}) {
  if (!isActive) {
    return (
      <form action={toggleAdminActive.bind(null, adminId)} className={menuItem ? "w-full" : undefined}>
        <button
          type="submit"
          role={menuItem ? "menuitem" : undefined}
          className={
            menuItem
              ? actionMenuItemClass
              : "inline-flex min-h-11 items-center text-sm font-medium text-steel hover:text-steel-dark"
          }
        >
          Aktifkan
        </button>
      </form>
    );
  }
  return (
    <ConfirmForm
      action={toggleAdminActive.bind(null, adminId)}
      title="Nonaktifkan admin?"
      message="Akun ini tidak bisa masuk sampai diaktifkan lagi."
      confirmLabel="Nonaktifkan"
      triggerLabel="Nonaktifkan"
      triggerClassName={
        menuItem ? actionMenuDangerClass : "inline-flex min-h-11 items-center text-sm font-medium text-rose-600 hover:text-rose-700"
      }
      menuItem={menuItem}
      successMessage="Status admin diperbarui."
    />
  );
}
