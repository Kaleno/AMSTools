"use client";

import { useActionState, useState } from "react";
import { PasswordField } from "@/components/password-field";
import { PasswordInput } from "@/components/password-input";
import { FormShell } from "@/components/form-shell";
import { Field } from "@/components/ui";
import { changePersonalPassword, type ActionState } from "./password-actions";

const initial: ActionState = { error: null };

export function AccountForm() {
  const [state, formAction] = useActionState(changePersonalPassword, initial);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const confirmTouched = password.length > 0 || confirmPassword.length > 0;

  return (
    <FormShell action={formAction} error={state?.error} submitLabel="Simpan password">
      <h2 className="font-semibold text-slate-900">Ganti password</h2>
      <p className="text-sm text-slate-500">Menyimpan password baru mengakhiri sesi di perangkat lain.</p>
      <Field label="Password saat ini">
        <PasswordInput name="currentPassword" required autoComplete="current-password" />
      </Field>
      <PasswordField name="newPassword" label="Password baru" required onValueChange={setPassword} />
      <Field label="Ulangi password baru">
        <PasswordInput
          name="confirmPassword"
          required
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
        />
      </Field>
      {confirmTouched ? (
        <p className={`text-xs ${password === confirmPassword ? "text-emerald-700" : "text-slate-500"}`}>
          {password === confirmPassword ? "Konfirmasi sama." : "Konfirmasi belum sama."}
        </p>
      ) : null}
    </FormShell>
  );
}
