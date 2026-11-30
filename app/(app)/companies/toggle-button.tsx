"use client";

import { toggleCompanyStatus } from "./actions";
import { actionMenuDangerClass, actionMenuItemClass } from "@/components/action-menu";
import { ConfirmForm } from "@/components/confirm-form";

export function ToggleStatusButton({
  tenantId,
  isActive,
  menuItem = false,
}: {
  tenantId: string;
  isActive: boolean;
  menuItem?: boolean;
}) {
  if (!isActive) {
    return (
      <form action={toggleCompanyStatus.bind(null, tenantId)} className={menuItem ? "w-full" : undefined}>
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
      action={toggleCompanyStatus.bind(null, tenantId)}
      title="Nonaktifkan perusahaan?"
      message="Pengguna perusahaan ini tidak bisa masuk sampai diaktifkan lagi."
      confirmLabel="Nonaktifkan"
      triggerLabel="Nonaktifkan"
      triggerClassName={
        menuItem ? actionMenuDangerClass : "inline-flex min-h-11 items-center text-sm font-medium text-rose-600 hover:text-rose-700"
      }
      menuItem={menuItem}
      successMessage="Status perusahaan diperbarui."
    />
  );
}
