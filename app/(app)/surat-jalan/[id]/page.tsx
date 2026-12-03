import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/current-user";
import { formatWibLong } from "@/lib/datetime";
import { CustomerBlock } from "@/components/customer-block";
import { detailActionPageClass } from "@/components/detail-action-bar";
import { BackLink, MetaGrid, PageHeader, StatusRow, TableWrap, tableClass, tdClass, thClass, theadClass, trClass } from "@/components/ui";
import { DocBadge } from "@/app/(app)/invoices/invoice-badges";
import { StatusBadge } from "@/components/status-badge";
import { PROOF_MAX_PHOTOS, proofMediaUrl } from "@/lib/proof-photo";
import { SuratJalanDetailActions } from "./detail-actions";
import { ProofForm } from "./proof-form";
import { ProofGallery } from "./proof-gallery";

export default async function SuratJalanDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const current = await requirePermission("canManageSuratJalan");
  const sj = await prisma.suratJalan.findFirst({
    where: { id, tenantId: current.tenant.id },
    include: {
      items: true,
      photos: { orderBy: { createdAt: "asc" } },
      createdBy: true,
      batalBy: true,
      invoice: { include: { customer: true } },
    },
  });
  if (!sj) notFound();

  const received = sj.statusPengiriman === "DITERIMA";
  const batal = sj.statusPengiriman === "BATAL";
  const invoiceVoid = sj.invoice.statusDokumen === "VOID";
  const photoCount = sj.photos.length;
  const hasProof = photoCount > 0 || Boolean(sj.buktiTerimaUrl);
  const canCancel = current.user.role === "OWNER" && !batal && !received && !hasProof;
  const photos = sj.photos.map((photo, index) => ({
    id: photo.id,
    src: proofMediaUrl(photo.path, { version: photo.createdAt.getTime() }),
    downloadHref: proofMediaUrl(photo.path, { download: true }),
    label: `Bukti ${index + 1}`,
  }));
  const meta = [
    { label: "Tanggal", value: formatWibLong(sj.tanggalSuratJalan) },
    { label: "No. PO", value: sj.noPo || "—" },
    { label: "Dibuat oleh", value: sj.createdBy.name },
    {
      label: "Invoice",
      value: (
        <Link href={`/invoices/${sj.invoiceId}`} className="break-all text-steel hover:text-steel-dark">
          {sj.invoice.noInvoice}
        </Link>
      ),
    },
  ];
  if (sj.tanggalDiterima) {
    meta.push({ label: "Diterima", value: formatWibLong(sj.tanggalDiterima) });
  }
  if (batal && sj.batalAt) {
    meta.push({
      label: "Dibatalkan",
      value: `${formatWibLong(sj.batalAt)}${sj.batalBy ? ` · ${sj.batalBy.name}` : ""}`,
    });
  }

  const detailActions = (place: "header" | "sticky") => (
    <SuratJalanDetailActions place={place} suratJalanId={sj.id} invoiceId={sj.invoiceId} canCancel={canCancel} />
  );

  return (
    <div className={detailActionPageClass}>
      {detailActions("sticky")}
      <div className="min-w-0">
        <BackLink href="/surat-jalan">Surat Jalan</BackLink>
        <PageHeader
          showOnMobile
          title={sj.noSuratJalan}
          description={sj.invoice.customer.namaPt}
          action={detailActions("header")}
        />
        <StatusRow>
          {invoiceVoid ? <DocBadge status="VOID" /> : null}
          <StatusBadge tone={batal ? "rose" : received ? "green" : invoiceVoid ? "slate" : "amber"}>
            {batal ? "Batal" : received ? "Diterima" : invoiceVoid ? "Dikirim · invoice batal" : "Dikirim · menunggu bukti"}
          </StatusBadge>
        </StatusRow>
        {batal ? (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
            <span className="font-medium text-slate-800">Alasan. </span>
            {sj.alasanBatal || "—"}
          </p>
        ) : null}
      </div>

      <CustomerBlock
        title="Tujuan"
        name={sj.invoice.customer.namaPt}
        pic={sj.invoice.customer.picName}
        phone={sj.invoice.customer.noTelp}
        address={sj.invoice.customer.alamatPengiriman}
      />

      <MetaGrid items={meta} />

      <div className="flex flex-col gap-5">
      <section className="panel order-1 p-4 lg:order-2 lg:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900">{received ? "Foto bukti" : "Bukti terima"}</h2>
          <StatusBadge tone={photoCount >= PROOF_MAX_PHOTOS ? "amber" : "slate"}>
            <span title={`${photoCount} dari ${PROOF_MAX_PHOTOS} foto`}>
              {photoCount}/{PROOF_MAX_PHOTOS}
            </span>
          </StatusBadge>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-slate-500">
          {batal
            ? "Surat jalan ini dibatalkan. Bukti terima tidak bisa diunggah."
            : invoiceVoid
              ? "Invoice ini sudah dibatalkan. Bukti terima tidak bisa diunggah."
              : received
                ? "Foto tanda terima. Satu surat jalan menyimpan sampai 5 foto."
                : "Ambil foto surat jalan yang sudah ditandatangani penerima. Maksimal 5 foto."}
        </p>
        {photos.length > 0 ? (
          <div className="mt-4">
            <ProofGallery photos={photos} />
          </div>
        ) : null}
        {batal || invoiceVoid ? (
          <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm leading-relaxed text-amber-800">
            {batal ? "Unggah bukti dimatikan karena surat jalan sudah batal." : "Unggah bukti dimatikan karena invoice sudah batal."}
          </p>
        ) : photoCount >= PROOF_MAX_PHOTOS ? (
          <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm leading-relaxed text-amber-800">
            Sudah {PROOF_MAX_PHOTOS}/{PROOF_MAX_PHOTOS} foto. Hapus satu foto untuk menambah lagi.
          </p>
        ) : (
          <div className="mt-4">
            <ProofForm suratJalanId={sj.id} hasPhotos={received || photoCount > 0} />
          </div>
        )}
      </section>

      <div className="panel order-2 overflow-hidden lg:order-1">
        <div className="divide-y divide-slate-100 lg:hidden">
          {sj.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">{item.namaProduk}</p>
                <p className="text-xs text-slate-500">{item.keterangan || item.satuan}</p>
              </div>
              <p className="text-sm font-semibold tabular-nums">
                {item.qty} {item.satuan}
              </p>
            </div>
          ))}
        </div>
        <div className="hidden lg:block">
          <TableWrap>
            <table className={tableClass}>
              <thead className={theadClass}>
                <tr>
                  <th className={thClass}>Nama Barang</th>
                  <th className={thClass}>Qty</th>
                  <th className={thClass}>Satuan</th>
                  <th className={thClass}>Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {sj.items.map((item) => (
                  <tr key={item.id} className={trClass}>
                    <td className={tdClass}>{item.namaProduk}</td>
                    <td className={`${tdClass} tabular-nums`}>{item.qty}</td>
                    <td className={tdClass}>{item.satuan}</td>
                    <td className={tdClass}>{item.keterangan || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        </div>
      </div>
      </div>
    </div>
  );
}
