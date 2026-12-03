"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PublicError, actionErrorMessage } from "@/lib/public-error";
import { requirePermission, requireUser } from "@/lib/current-user";
import { nextDocumentNumber } from "@/lib/document-number";
import { parseWibDate, wibDateString } from "@/lib/datetime";
import { lockInvoiceRow } from "@/lib/invoice-row-lock";
import { OWNER_ONLY_CANCEL, REASON_REQUIRED, suratJalanCancelBlock } from "@/lib/surat-jalan-cancel";
import {
  computeStatusPengiriman,
  lockedSuratJalanCreateError,
  nextSuratJalanUrutan,
  shipmentQtyError,
} from "@/lib/shipping";
import { proofCountError } from "@/lib/proof-photo";
import { deleteProofFile, saveProofPhoto } from "@/lib/uploads";

const NUMBER_TAKEN = "Nomor Surat Jalan sudah dipakai.";

export type ActionState = { error: string | null };

function str(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function previewSjNumber(date: string) {
  const current = await requirePermission("canManageSuratJalan");
  try {
    return await nextDocumentNumber({ tenant: current.tenant, kind: "suratJalan", date });
  } catch (error) {
    actionErrorMessage(error, "surat-jalan.previewNumber", "Gagal membuat nomor.");
    return "";
  }
}

async function assertSuratJalanNumberAvailable(
  tx: Prisma.TransactionClient,
  tenantId: string,
  noSuratJalan: string,
) {
  const existing = await tx.suratJalan.findFirst({
    where: { tenantId, noSuratJalan },
    select: { id: true },
  });
  if (existing) throw new PublicError(NUMBER_TAKEN);
  return noSuratJalan;
}

export async function createSuratJalan(invoiceId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const current = await requirePermission("canManageSuratJalan");
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, tenantId: current.tenant.id },
    include: { items: true, suratJalans: { include: { items: true } } },
  });
  if (!invoice) return { error: "Invoice tidak ditemukan." };
  if (invoice.statusDokumen === "VOID") return { error: "Invoice batal tidak bisa dikirim." };

  const tanggal = str(formData, "tanggalSuratJalan") || wibDateString();
  const submittedNo = str(formData, "noSuratJalan");
  const numberTouched = formData.get("noSuratJalanTouched") === "1";
  const customNumber = numberTouched && submittedNo ? submittedNo : "";

  type Line = { invoiceItemId: string; qty: number; keterangan: string };
  let lines: Line[] = [];
  try {
    lines = JSON.parse(str(formData, "itemsJson") || "[]") as Line[];
  } catch {
    return { error: "Data item tidak valid." };
  }

  const toShip = lines
    .map((line) => ({
      ...line,
      qty: Number(line.qty) || 0,
      keterangan: line.keterangan?.trim() || null,
    }))
    .filter((line) => line.qty > 0);

  if (toShip.length === 0) return { error: "Isi minimal satu qty pengiriman." };

  const qtyError = shipmentQtyError(invoice, toShip);
  if (qtyError) return { error: qtyError };

  try {
    const created = await prisma.$transaction(async (tx) => {
      const locked = await lockInvoiceRow(tx, invoice.id, current.tenant.id);
      if (!locked) throw new PublicError("Invoice tidak ditemukan.");

      const fresh = await tx.invoice.findFirst({
        where: { id: invoice.id, tenantId: current.tenant.id },
        include: { items: true, suratJalans: { include: { items: true } } },
      });
      if (!fresh) throw new PublicError("Invoice tidak ditemukan.");

      const blocked = lockedSuratJalanCreateError(fresh, toShip);
      if (blocked) throw new PublicError(blocked);

      const urutan = nextSuratJalanUrutan(fresh.suratJalans);
      const noSuratJalan = customNumber
        ? await assertSuratJalanNumberAvailable(tx, current.tenant.id, customNumber)
        : await nextDocumentNumber({
            tenant: current.tenant,
            kind: "suratJalan",
            date: tanggal,
            db: tx,
          });

      const freshItems = new Map(fresh.items.map((item) => [item.id, item]));
      const sj = await tx.suratJalan.create({
        data: {
          tenantId: current.tenant.id,
          invoiceId: invoice.id,
          noSuratJalan,
          noPo: invoice.noPo,
          tanggalSuratJalan: parseWibDate(tanggal),
          urutan,
          catatanPengiriman: str(formData, "catatanPengiriman") || null,
          createdById: current.user.id,
          items: {
            create: toShip.map((line) => {
              const source = freshItems.get(line.invoiceItemId);
              if (!source) throw new PublicError("Ada item yang tidak termasuk invoice.");
              return {
                invoiceItemId: source.id,
                namaProduk: source.namaProduk,
                satuan: source.satuan,
                qty: line.qty,
                keterangan: line.keterangan,
              };
            }),
          },
        },
      });

      const refreshed = await tx.invoice.findFirstOrThrow({
        where: { id: invoice.id, tenantId: current.tenant.id },
        include: { items: true, suratJalans: { include: { items: true } } },
      });
      const statusUpdate = await tx.invoice.updateMany({
        where: { id: invoice.id, tenantId: current.tenant.id },
        data: { statusPengiriman: computeStatusPengiriman(refreshed) },
      });
      if (statusUpdate.count !== 1) throw new PublicError("Invoice tidak ditemukan.");
      return sj;
    });

    revalidatePath("/invoices");
    revalidatePath(`/invoices/${invoice.id}`);
    revalidatePath("/surat-jalan");
    redirect(`/surat-jalan/${created.id}?notice=${encodeURIComponent("Surat jalan dibuat.")}`);
  } catch (error) {
    return {
      error: actionErrorMessage(error, "surat-jalan.create", "Gagal membuat Surat Jalan.", {
        uniqueMessage: NUMBER_TAKEN,
      }),
    };
  }
}

export async function cancelSuratJalan(suratJalanId: string, formData: FormData): Promise<ActionState> {
  const current = await requireUser();
  const tenant = current.tenant;
  if (current.user.role !== "OWNER" || !tenant) {
    return { error: OWNER_ONLY_CANCEL };
  }

  const alasan = str(formData, "alasan");
  if (!alasan) return { error: REASON_REQUIRED };

  const existing = await prisma.suratJalan.findFirst({
    where: { id: suratJalanId, tenantId: tenant.id },
    select: { id: true, invoiceId: true },
  });
  if (!existing) return { error: "Surat Jalan tidak ditemukan." };

  try {
    await prisma.$transaction(async (tx) => {
      const locked = await lockInvoiceRow(tx, existing.invoiceId, tenant.id);
      if (!locked) throw new PublicError("Invoice tidak ditemukan.");

      const fresh = await tx.suratJalan.findFirst({
        where: { id: existing.id, tenantId: tenant.id },
      });
      if (!fresh) throw new PublicError("Surat Jalan tidak ditemukan.");

      const blocked = suratJalanCancelBlock({
        role: current.user.role,
        statusPengiriman: fresh.statusPengiriman,
        buktiTerimaUrl: fresh.buktiTerimaUrl,
        alasan,
      });
      if (blocked) throw new PublicError(blocked);

      const cancelled = await tx.suratJalan.updateMany({
        where: { id: fresh.id, tenantId: tenant.id },
        data: {
          statusPengiriman: "BATAL",
          alasanBatal: alasan,
          batalAt: new Date(),
          batalById: current.user.id,
        },
      });
      if (cancelled.count !== 1) throw new PublicError("Surat Jalan tidak ditemukan.");

      const refreshed = await tx.invoice.findFirstOrThrow({
        where: { id: fresh.invoiceId, tenantId: tenant.id },
        include: { items: true, suratJalans: { include: { items: true } } },
      });
      const statusUpdate = await tx.invoice.updateMany({
        where: { id: fresh.invoiceId, tenantId: tenant.id },
        data: { statusPengiriman: computeStatusPengiriman(refreshed) },
      });
      if (statusUpdate.count !== 1) throw new PublicError("Invoice tidak ditemukan.");
    });
  } catch (error) {
    return { error: actionErrorMessage(error, "surat-jalan.cancel", "Gagal membatalkan Surat Jalan.") };
  }

  revalidatePath(`/surat-jalan/${existing.id}`);
  revalidatePath("/surat-jalan");
  revalidatePath(`/invoices/${existing.invoiceId}`);
  revalidatePath("/invoices");
  revalidatePath("/dashboard");
  return { error: null };
}

export async function uploadProof(suratJalanId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const current = await requirePermission("canManageSuratJalan");
  const sj = await prisma.suratJalan.findFirst({
    where: { id: suratJalanId, tenantId: current.tenant.id },
    include: { invoice: { select: { id: true, statusDokumen: true } } },
  });
  if (!sj) return { error: "Surat Jalan tidak ditemukan." };
  if (sj.statusPengiriman === "BATAL") {
    return { error: "Surat Jalan batal tidak bisa menerima bukti." };
  }
  if (sj.invoice.statusDokumen === "VOID") {
    return { error: "Invoice sudah dibatalkan. Bukti terima tidak bisa diunggah." };
  }

  const file = formData.get("bukti");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Pilih foto bukti terima." };
  }

  let savedPath: string | null = null;
  try {
    const saved = await saveProofPhoto(current.tenant.id, file);
    savedPath = saved.path;
    await prisma.$transaction(async (tx) => {
      const locked = await lockInvoiceRow(tx, sj.invoice.id, current.tenant.id);
      if (!locked) throw new PublicError("Invoice tidak ditemukan.");
      const fresh = await tx.suratJalan.findFirst({
        where: { id: sj.id, tenantId: current.tenant.id },
        include: {
          invoice: { select: { statusDokumen: true } },
          _count: { select: { photos: true } },
        },
      });
      if (!fresh) throw new PublicError("Surat Jalan tidak ditemukan.");
      if (fresh.statusPengiriman === "BATAL") {
        throw new PublicError("Surat Jalan batal tidak bisa menerima bukti.");
      }
      if (fresh.invoice.statusDokumen === "VOID") {
        throw new PublicError("Invoice sudah dibatalkan. Bukti terima tidak bisa diunggah.");
      }
      const countError = proofCountError(fresh._count.photos);
      if (countError) throw new PublicError(countError);
      await tx.suratJalanPhoto.create({
        data: {
          tenantId: current.tenant.id,
          suratJalanId: fresh.id,
          path: saved.path,
          mime: saved.mime,
          size: saved.size,
          createdById: current.user.id,
        },
      });
      const proofUpdate = await tx.suratJalan.updateMany({
        where: { id: fresh.id, tenantId: current.tenant.id },
        data: {
          buktiTerimaUrl: fresh.buktiTerimaUrl ?? saved.path,
          statusPengiriman: "DITERIMA",
          ...(fresh.tanggalDiterima ? {} : { tanggalDiterima: new Date() }),
        },
      });
      if (proofUpdate.count !== 1) throw new PublicError("Surat Jalan tidak ditemukan.");
    });
  } catch (error) {
    if (savedPath) await deleteProofFile(savedPath).catch(() => undefined);
    return { error: actionErrorMessage(error, "surat-jalan.proof", "Gagal unggah bukti.") };
  }

  revalidatePath(`/surat-jalan/${sj.id}`);
  revalidatePath("/surat-jalan");
  revalidatePath("/dashboard");
  redirect(
    `/surat-jalan/${sj.id}?notice=${encodeURIComponent(sj.tanggalDiterima ? "Foto bukti ditambahkan." : "Bukti diterima.")}`,
  );
}

export async function deleteProofPhoto(photoId: string): Promise<ActionState> {
  const current = await requirePermission("canManageSuratJalan");
  const photo = await prisma.suratJalanPhoto.findFirst({
    where: { id: photoId, tenantId: current.tenant.id },
    select: {
      id: true,
      path: true,
      suratJalanId: true,
      suratJalan: { select: { invoiceId: true } },
    },
  });
  if (!photo) return { error: "Foto tidak ditemukan." };

  try {
    await prisma.$transaction(async (tx) => {
      const locked = await lockInvoiceRow(tx, photo.suratJalan.invoiceId, current.tenant.id);
      if (!locked) throw new PublicError("Invoice tidak ditemukan.");
      const fresh = await tx.suratJalanPhoto.findFirst({
        where: { id: photo.id, tenantId: current.tenant.id },
      });
      if (!fresh) throw new PublicError("Foto tidak ditemukan.");
      const deleted = await tx.suratJalanPhoto.deleteMany({
        where: { id: fresh.id, tenantId: current.tenant.id },
      });
      if (deleted.count !== 1) throw new PublicError("Foto tidak ditemukan.");
      const owner = await tx.suratJalan.findFirst({
        where: { id: fresh.suratJalanId, tenantId: current.tenant.id },
        select: { buktiTerimaUrl: true },
      });
      if (owner?.buktiTerimaUrl === fresh.path) {
        const next = await tx.suratJalanPhoto.findFirst({
          where: { suratJalanId: fresh.suratJalanId, tenantId: current.tenant.id },
          orderBy: { createdAt: "asc" },
          select: { path: true },
        });
        const coverUpdate = await tx.suratJalan.updateMany({
          where: { id: fresh.suratJalanId, tenantId: current.tenant.id },
          data: { buktiTerimaUrl: next?.path ?? null },
        });
        if (coverUpdate.count !== 1) throw new PublicError("Surat Jalan tidak ditemukan.");
      }
    });
  } catch (error) {
    return { error: actionErrorMessage(error, "surat-jalan.proof.delete", "Gagal menghapus foto.") };
  }

  await deleteProofFile(photo.path).catch((error) => {
    actionErrorMessage(error, "surat-jalan.proof.delete-file", "Gagal menghapus berkas.");
  });

  revalidatePath(`/surat-jalan/${photo.suratJalanId}`);
  revalidatePath("/surat-jalan");
  revalidatePath("/dashboard");
  return { error: null };
}
