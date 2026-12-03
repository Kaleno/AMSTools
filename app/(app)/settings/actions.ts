"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRoles } from "@/lib/current-user";
import { settingsOwnPasswordMessage } from "@/lib/own-password";
import { passwordFrom } from "@/lib/password-policy";
import { setSessionCookie } from "@/lib/session-cookie";
import { actionErrorMessage } from "@/lib/public-error";
import { saveTenantLogo } from "@/lib/uploads";

export type ActionState = { error: string | null; ok?: boolean };

function str(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function updateSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const current = await requireRoles(["OWNER"]);
  const tenantId = current.tenant!.id;

  const namaPt = str(formData, "namaPt");
  const tagline = str(formData, "tagline");
  const alamatPt = str(formData, "alamatPt");
  const telpPt = str(formData, "telpPt");
  const npwpPt = str(formData, "npwpPt");
  const kotaSurat = str(formData, "kotaSurat") || "Cikarang";
  const invoicePrefix = str(formData, "invoicePrefix") || "AMS/CKR/";
  const productPrefix = str(formData, "productPrefix") || "PRD-";
  const bankInfo = str(formData, "bankInfo");
  const invoiceSignatory = str(formData, "invoiceSignatory") || "Dody Heryanto";
  const invoiceFooterNote = str(formData, "invoiceFooterNote");
  const sjFooterNote = str(formData, "sjFooterNote");
  const ppnRaw = str(formData, "ppnPercentage");
  const ppnPercentage = Number(ppnRaw || "11");
  const dueDays = Number(str(formData, "dashboardDueDays") || "7");
  const currentPassword = passwordFrom(formData, "currentPassword");
  const newPassword = passwordFrom(formData, "newPassword");
  const confirmPassword = passwordFrom(formData, "confirmPassword");

  if (!namaPt || !alamatPt || !telpPt) {
    return { error: "Nama PT, alamat, dan telepon wajib diisi." };
  }
  if (Number.isNaN(ppnPercentage) || ppnPercentage < 0) {
    return { error: "Persentase PPN tidak valid." };
  }
  if (!Number.isInteger(dueDays) || dueDays < 1 || dueDays > 90) {
    return { error: "Rentang jatuh tempo terdekat harus bilangan 1 sampai 90 hari." };
  }

  const logo = formData.get("logo");
  let logoUrl: string | undefined;
  if (logo instanceof File && logo.size > 0) {
    try {
      logoUrl = await saveTenantLogo(tenantId, logo);
    } catch (error) {
      return { error: actionErrorMessage(error, "settings.logo", "Gagal unggah logo.") };
    }
  }

  try {
    if (currentPassword || newPassword || confirmPassword) {
    const currentMatches = currentPassword
      ? await bcrypt.compare(currentPassword, current.user.passwordHash)
      : false;
    const message = settingsOwnPasswordMessage({
      currentPassword,
      newPassword,
      confirmPassword,
      currentMatches,
    });
    if (message) return { error: message };
    const passwordHash = await bcrypt.hash(newPassword, 12);
    const passwordUpdated = await prisma.user.updateMany({
      where: { id: current.user.id, tenantId },
      data: {
        passwordHash,
        mustChangePassword: false,
        sessionVersion: { increment: 1 },
      },
    });
    if (passwordUpdated.count !== 1) return { error: "Pengguna tidak ditemukan." };
    const updated = await prisma.user.findFirstOrThrow({
      where: { id: current.user.id, tenantId },
    });
    await setSessionCookie(updated);
    }

    const tenantUpdated = await prisma.tenant.updateMany({
      where: { id: tenantId },
      data: {
        namaPt,
        tagline: tagline || null,
        alamatPt,
        telpPt,
        npwpPt: npwpPt || null,
        kotaSurat,
        invoicePrefix,
        productPrefix,
        bankInfo: bankInfo || null,
        invoiceSignatory,
        invoiceFooterNote: invoiceFooterNote || null,
        sjFooterNote: sjFooterNote || null,
        ppnPercentage,
        dashboardDueDays: dueDays,
        ...(logoUrl ? { logoUrl } : {}),
      },
    });
    if (tenantUpdated.count !== 1) return { error: "Perusahaan tidak ditemukan." };

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  revalidatePath("/reports/due-dates");
    return { error: null, ok: true };
  } catch (error) {
    return { error: actionErrorMessage(error, "settings.update", "Gagal menyimpan pengaturan.") };
  }
}
