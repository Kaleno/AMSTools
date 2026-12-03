import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/current-user";
import { formatWibLong } from "@/lib/datetime";
import { padRows } from "@/lib/print-rows";
import { CompanyLetterhead } from "../../company-letterhead";
import { PrintCell } from "../../print-cell";
import { PrintPreviewFrame } from "../../print-preview-frame";
import { PrintToolbar } from "../../print-toolbar";

export default async function PrintSuratJalanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const current = await requirePermission("canManageSuratJalan");
  const sj = await prisma.suratJalan.findFirst({
    where: { id, tenantId: current.tenant.id },
    include: {
      items: true,
      tenant: true,
      invoice: { include: { customer: true } },
    },
  });
  if (!sj) notFound();
  const batal = sj.statusPengiriman === "BATAL";
  const tenant = sj.tenant;
  const customer = sj.invoice.customer;
  const rows = padRows(sj.items, 6);

  return (
    <>
      <PrintToolbar backHref={`/surat-jalan/${sj.id}`} />
      <PrintPreviewFrame>
      <article className="print-sheet relative border border-black bg-white p-5">
        {batal ? (
          <div className="sj-batal-stamp" aria-hidden="true">
            BATAL
          </div>
        ) : null}
        <CompanyLetterhead tenant={tenant} className="mb-3 border-b border-black pb-3" />

        <div className="mb-3 flex justify-between gap-6">
          <div>
            <p className="text-lg font-bold">SURAT JALAN</p>
            <p>No. Surat Jalan : {sj.noSuratJalan}</p>
            <p>Tanggal : {formatWibLong(sj.tanggalSuratJalan)}</p>
            <p>No. PO : {sj.noPo || "-"}</p>
            {batal ? <p className="mt-1 font-bold">Status : BATAL</p> : null}
          </div>
          <div className="min-w-0 max-w-[50%] break-words">
            <p>
              <span className="font-bold">Tujuan :</span>
              <br />
              <span className="font-bold">{customer.namaPt}</span>
              <br />
              {customer.alamatPengiriman}
              <br />
              Telp. {customer.noTelp}
            </p>
          </div>
        </div>

        <p className="mb-2">Dikirimkan barang - barang sebagai berikut :</p>

        <table className="items">
          <thead>
            <tr>
              <th style={{ width: 40 }}>
                <PrintCell>No</PrintCell>
              </th>
              <th>
                <PrintCell>Nama Barang</PrintCell>
              </th>
              <th style={{ width: 80 }}>
                <PrintCell>Qty</PrintCell>
              </th>
              <th style={{ width: 80 }}>
                <PrintCell>Satuan</PrintCell>
              </th>
              <th>
                <PrintCell>Keterangan</PrintCell>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item, index) => (
              <tr key={item?.id ?? `empty-${index}`}>
                <td>
                  <PrintCell>{item ? index + 1 : null}</PrintCell>
                </td>
                <td>
                  <PrintCell>{item?.namaProduk}</PrintCell>
                </td>
                <td>
                  <PrintCell>{item ? item.qty : null}</PrintCell>
                </td>
                <td>
                  <PrintCell>{item?.satuan}</PrintCell>
                </td>
                <td>
                  <PrintCell>{item?.keterangan}</PrintCell>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {batal && sj.alasanBatal ? <p className="mt-3">Alasan batal : {sj.alasanBatal}</p> : null}
        {tenant.sjFooterNote ? <p className="mt-3">{tenant.sjFooterNote}</p> : null}

        <div className="mt-10 flex justify-between px-6">
          <div className="w-40 text-center">
            <p>Diterima Oleh</p>
            <div className="sj-sign-gap" />
            <p className="border-t border-black pt-1">&nbsp;</p>
          </div>
          <div className="w-40 text-center">
            <p>Dibuat Oleh</p>
            <div className="sj-sign-gap" />
            <p className="border-t border-black pt-1">&nbsp;</p>
          </div>
        </div>
      </article>
      </PrintPreviewFrame>
    </>
  );
}
