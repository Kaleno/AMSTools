"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { unrestrictedPasswordChangeMessage } from "@/lib/own-password";
import { passwordFrom, passwordPolicyMessage } from "@/lib/password-policy";
import { prisma } from "@/lib/prisma";
import { actionErrorMessage } from "@/lib/public-error";
import { setSessionCookie } from "@/lib/session-cookie";

export type ActionState = { error: string | null };

export async function changeOwnPassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const current = await getCurrentUser();
  if (!current) redirect("/login");
  const blocked = unrestrictedPasswordChangeMessage(current.user.mustChangePassword);
  if (blocked) return { error: blocked };

  const password = passwordFrom(formData, "password");
  const confirmPassword = passwordFrom(formData, "confirmPassword");
  if (!password || !confirmPassword) {
    return { error: "Password baru dan konfirmasi wajib diisi." };
  }
  if (password !== confirmPassword) {
    return { error: "Konfirmasi password tidak sama." };
  }
  const policy = passwordPolicyMessage(password);
  if (policy) return { error: policy };

  let updated;
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const touched = await prisma.user.updateMany({
      where: { id: current.user.id, tenantId: current.user.tenantId },
      data: {
        passwordHash,
        mustChangePassword: false,
        sessionVersion: { increment: 1 },
      },
    });
    if (touched.count !== 1) return { error: "Pengguna tidak ditemukan." };
    updated = await prisma.user.findFirstOrThrow({
      where: { id: current.user.id, tenantId: current.user.tenantId },
    });
    await setSessionCookie(updated);
  } catch (error) {
    return { error: actionErrorMessage(error, "password.change", "Gagal mengganti password.") };
  }
  redirect(`/dashboard?notice=${encodeURIComponent("Password berhasil diganti.")}`);
}
