"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRoles } from "@/lib/current-user";
import { ownPasswordChangeMessage } from "@/lib/own-password";
import { passwordFrom } from "@/lib/password-policy";
import { setSessionCookie } from "@/lib/session-cookie";
import { actionErrorMessage } from "@/lib/public-error";
import {
  LANDING_CATEGORY_KEYS,
  serializeLandingCategoryBlurbs,
  serializeLandingHighlights,
} from "@/lib/landing-content";
import { saveTenantLogo } from "@/lib/uploads";
import { isSettingsSection, type SettingsSection } from "./sections";

export type ActionState = { error: string | null; ok?: boolean; section?: SettingsSection };

function str(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function updateSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const current = await requireRoles(["OWNER"]);
  const tenantId = current.tenant!.id;
  const sectionRaw = str(formData, "section");
  if (!isSettingsSection(sectionRaw)) {
    return { error: "Bagian pengaturan tidak valid." };
  }
  const section = sectionRaw;

  try {
    if (section === "akun") {
      const currentPassword = passwordFrom(formData, "currentPassword");
      const newPassword = passwordFrom(formData, "newPassword");
      const confirmPassword = passwordFrom(formData, "confirmPassword");
      if (!currentPassword && !newPassword && !confirmPassword) {
        return { error: "Isi password saat ini dan password baru.", section };
      }
      const currentMatches = currentPassword
        ? await bcrypt.compare(currentPassword, current.user.passwordHash)
        : false;
      const message = ownPasswordChangeMessage({
        currentPassword,
        newPassword,
        confirmPassword,
        currentMatches,
      });
      if (message) return { error: message, section };

      const passwordHash = await bcrypt.hash(newPassword, 12);
      const passwordUpdated = await prisma.user.updateMany({
        where: { id: current.user.id, tenantId },
        data: {
          passwordHash,
          mustChangePassword: false,
          sessionVersion: { increment: 1 },
        },
      });
      if (passwordUpdated.count !== 1) return { error: "Pengguna tidak ditemukan.", section };
      const updated = await prisma.user.findFirstOrThrow({
        where: { id: current.user.id, tenantId },
      });
      await setSessionCookie(updated);
      revalidatePath("/settings");
      return { error: null, ok: true, section };
    }

    if (section === "profil") {
      const namaPt = str(formData, "namaPt");
      const tagline = str(formData, "tagline");
      const alamatPt = str(formData, "alamatPt");
      const telpPt = str(formData, "telpPt");
      const npwpPt = str(formData, "npwpPt");
      const kotaSurat = str(formData, "kotaSurat") || "Cikarang";
      if (!namaPt || !alamatPt || !telpPt) {
        return { error: "Nama PT, alamat, dan telepon wajib diisi.", section };
      }

      const logo = formData.get("logo");
      let logoUrl: string | undefined;
      if (logo instanceof File && logo.size > 0) {
        try {
          logoUrl = await saveTenantLogo(tenantId, logo);
        } catch (error) {
          return { error: actionErrorMessage(error, "settings.logo", "Gagal unggah logo."), section };
        }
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
          ...(logoUrl ? { logoUrl } : {}),
        },
      });
      if (tenantUpdated.count !== 1) return { error: "Perusahaan tidak ditemukan.", section };
      revalidatePath("/settings");
      revalidatePath("/");
      return { error: null, ok: true, section };
    }

    if (section === "website") {
      const landingHeroHeadline = str(formData, "landingHeroHeadline");
      const landingHeroText = str(formData, "landingHeroText");
      const landingAboutText = str(formData, "landingAboutText");
      const landingHighlights = serializeLandingHighlights(
        String(formData.get("landingHighlights") ?? "")
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean),
      );
      const blurbs: Partial<Record<(typeof LANDING_CATEGORY_KEYS)[number], string>> = {};
      for (const key of LANDING_CATEGORY_KEYS) {
        blurbs[key] = str(formData, `landingCategory_${key}`);
      }
      const landingCategoryBlurbs = serializeLandingCategoryBlurbs(blurbs);
      const landingEmail = str(formData, "landingEmail");
      if (landingEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(landingEmail)) {
        return { error: "Format email publik tidak valid.", section };
      }

      const tenantUpdated = await prisma.tenant.updateMany({
        where: { id: tenantId },
        data: {
          landingHeroHeadline: landingHeroHeadline || null,
          landingHeroText: landingHeroText || null,
          landingAboutText: landingAboutText || null,
          landingHighlights: landingHighlights || null,
          landingCategoryBlurbs: landingCategoryBlurbs || null,
          landingEmail: landingEmail || null,
        },
      });
      if (tenantUpdated.count !== 1) return { error: "Perusahaan tidak ditemukan.", section };
      revalidatePath("/settings");
      revalidatePath("/");
      return { error: null, ok: true, section };
    }

    if (section === "operasional") {
      const invoicePrefix = str(formData, "invoicePrefix") || "AMS/CKR/";
      const productPrefix = str(formData, "productPrefix") || "PRD-";
      const ppnPercentage = Number(str(formData, "ppnPercentage") || "11");
      const dueDays = Number(str(formData, "dashboardDueDays") || "7");
      if (Number.isNaN(ppnPercentage) || ppnPercentage < 0) {
        return { error: "Persentase PPN tidak valid.", section };
      }
      if (!Number.isInteger(dueDays) || dueDays < 1 || dueDays > 90) {
        return { error: "Rentang jatuh tempo terdekat harus bilangan 1 sampai 90 hari.", section };
      }

      const tenantUpdated = await prisma.tenant.updateMany({
        where: { id: tenantId },
        data: {
          invoicePrefix,
          productPrefix,
          ppnPercentage,
          dashboardDueDays: dueDays,
        },
      });
      if (tenantUpdated.count !== 1) return { error: "Perusahaan tidak ditemukan.", section };
      revalidatePath("/settings");
      revalidatePath("/dashboard");
      revalidatePath("/reports/due-dates");
      return { error: null, ok: true, section };
    }

    // cetakan
    const bankInfo = str(formData, "bankInfo");
    const invoiceSignatory = str(formData, "invoiceSignatory") || "Dody Heryanto";
    const invoiceFooterNote = str(formData, "invoiceFooterNote");
    const sjFooterNote = str(formData, "sjFooterNote");
    const tenantUpdated = await prisma.tenant.updateMany({
      where: { id: tenantId },
      data: {
        bankInfo: bankInfo || null,
        invoiceSignatory,
        invoiceFooterNote: invoiceFooterNote || null,
        sjFooterNote: sjFooterNote || null,
      },
    });
    if (tenantUpdated.count !== 1) return { error: "Perusahaan tidak ditemukan.", section };
    revalidatePath("/settings");
    return { error: null, ok: true, section };
  } catch (error) {
    return { error: actionErrorMessage(error, "settings.update", "Gagal menyimpan pengaturan."), section };
  }
}
