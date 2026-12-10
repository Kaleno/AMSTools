"use client";

import { useActionState } from "react";
import type { ActionState } from "./actions";
import { PasswordField } from "@/components/password-field";
import { FormShell } from "@/components/form-shell";
import { Field, inputClass } from "@/components/ui";

const initial: ActionState = { error: null };

type Values = {
  namaPt?: string;
  tagline?: string | null;
  alamatPt?: string;
  telpPt?: string;
  kotaSurat?: string;
  isLandingPrimary?: boolean;
  ownerName?: string;
  ownerEmail?: string;
};

export function CompanyForm({
  action,
  values,
  submitLabel,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  values?: Values;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, initial);

  return (
    <FormShell action={formAction} error={state?.error} submitLabel={submitLabel} cancelHref="/companies" wide>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama PT">
          <input name="namaPt" required defaultValue={values?.namaPt} className={inputClass} />
        </Field>
        <Field label="Tagline">
          <input name="tagline" defaultValue={values?.tagline ?? ""} className={inputClass} />
        </Field>
        <Field label="No. Telepon PT">
          <input name="telpPt" required defaultValue={values?.telpPt} className={inputClass} />
        </Field>
        <Field label="Kota surat">
          <input name="kotaSurat" defaultValue={values?.kotaSurat ?? "Cikarang"} className={inputClass} />
        </Field>
      </div>
      <Field label="Alamat PT">
        <textarea name="alamatPt" required rows={3} defaultValue={values?.alamatPt} className={inputClass} />
      </Field>
      <label className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700">
        <input
          type="checkbox"
          name="isLandingPrimary"
          value="1"
          defaultChecked={Boolean(values?.isLandingPrimary)}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-steel focus:ring-steel/30"
        />
        <span>
          <span className="font-medium text-slate-900">Landing utama</span>
          <span className="mt-0.5 block text-slate-500">
            Tampilkan perusahaan ini di halaman publik `/`. Hanya satu perusahaan yang menjadi landing utama.
          </span>
        </span>
      </label>
      <div className="border-t border-steel-border pt-4">
        <p className="mb-3 text-sm font-semibold text-slate-800">Akun Owner</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama Owner">
            <input name="ownerName" required defaultValue={values?.ownerName} className={inputClass} />
          </Field>
          <Field label="Email login">
            <input
              name="ownerEmail"
              type="email"
              required
              defaultValue={values?.ownerEmail}
              className={inputClass}
            />
          </Field>
        </div>
        <div className="mt-4">
          <PasswordField
            name="ownerPassword"
            label={values ? "Password baru (kosongkan jika tidak diubah)" : "Password"}
            required={!values}
            hint={
              values
                ? "Kosongkan jika tidak diubah. Password baru langsung aktif dan mengakhiri sesi Owner. Untuk password sementara, gunakan Reset password di daftar."
                : undefined
            }
          />
        </div>
      </div>
    </FormShell>
  );
}
