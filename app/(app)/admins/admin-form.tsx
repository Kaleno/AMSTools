"use client";

import { useActionState } from "react";
import type { User } from "@prisma/client";
import type { ActionState } from "./actions";
import { PasswordField } from "@/components/password-field";
import { FormShell } from "@/components/form-shell";
import { Field, inputClass } from "@/components/ui";

const initial: ActionState = { error: null };

const PERMS = [
  { name: "canViewDashboard", label: "Dashboard" },
  { name: "canManageInvoice", label: "Invoice & pelunasan" },
  { name: "canManageSuratJalan", label: "Surat Jalan" },
  { name: "canManageMasterData", label: "Customer & Produk" },
  { name: "canViewReports", label: "Laporan" },
] as const;

export function AdminForm({
  action,
  admin,
  submitLabel,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  admin?: User;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, initial);

  return (
    <FormShell action={formAction} error={state?.error} submitLabel={submitLabel} cancelHref="/admins">
      <Field label="Nama">
        <input name="name" required defaultValue={admin?.name} className={inputClass} />
      </Field>
      <Field label="Email">
        <input name="email" type="email" required defaultValue={admin?.email} className={inputClass} />
      </Field>
      <PasswordField
        name="password"
        label={admin ? "Password baru (opsional)" : "Password"}
        required={!admin}
        hint={admin ? "Kosongkan jika tidak diubah. Password baru langsung aktif dan mengakhiri sesi admin." : undefined}
      />
      <fieldset className="space-y-1">
        <legend className="text-sm font-medium text-slate-700">Izin menu</legend>
        {PERMS.map((perm) => (
          <label key={perm.name} className="flex min-h-11 items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              name={perm.name}
              className="h-4 w-4"
              defaultChecked={admin ? Boolean(admin[perm.name]) : perm.name === "canViewDashboard"}
            />
            {perm.label}
          </label>
        ))}
      </fieldset>
    </FormShell>
  );
}
