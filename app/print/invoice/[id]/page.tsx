import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/current-user";
import { formatRupiah } from "@/lib/format";
import { formatWibLong } from "@/lib/datetime";
import { padRows } from "@/lib/print-rows";
import { CompanyLetterhead } from "../../company-letterhead";
import { PrintCell } from "../../print-cell";
import { PrintPreviewFrame } from "../../print-preview-frame";
import { PrintToolbar } from "../../print-toolbar";

export default async function PrintInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const current = await requirePermission("canManageInvoice");
  const invoice = await prisma.invoice.findFirst({
    where: { id, tenantId: current.tenant.id },
    include: { customer: true, items: true, tenant: true },
  });
  if (!invoice) notFound();
  const tenant = invoice.tenant;
  const rows = padRows(invoice.items, 6);

  return (
    <>
      <PrintToolbar backHref={`/invoices/${invoice.id}`} />
      <PrintPreviewFrame>
      <article className="print-sheet bg-white p-5">
        <CompanyLetterhead tenant={tenant} className="mb-3 border-b border-black pb-3" />

        <div className="mb-3 flex justify-between gap-6">
          <div>
            <p className="text-lg font-bold">INVOICE</p>
            <p>No. Invoice : {invoice.noInvoice}</p>
            <p>Tanggal : {formatWibLong(invoice.tanggalInvoice)}</p>
            <p>No. PO : {invoice.noPo || "-"}</p>
            <p>
              Tgl. Jatuh Tempo :{" "}
              {invoice.metodePembayaran === "CREDIT" && invoice.tanggalJatuhTempo
                ? formatWibLong(invoice.tanggalJatuhTempo)
                : "Cash"}
            </p>
          </div>
          <div>
            <p>
              <span className="font-bold">Kepada :</span>
              <br />
              <span className="font-bold">{invoice.customer.namaPt}</span>
              <br />
              {invoice.customer.alamatPengiriman}
              <br />
              Telp. {invoice.customer.noTelp}
            </p>
          </div>
        </div>

        <table className="items">
          <thead>
            <tr>
              <th style={{ width: 36 }}>
                <PrintCell>No.</PrintCell>
              </th>
              <th>
                <PrintCell>Nama Barang</PrintCell>
              </th>
              <th style={{ width: 70 }}>
                <PrintCell>QTY</PrintCell>
              </th>
              <th style={{ width: 70 }}>
                <PrintCell>Satuan</PrintCell>
              </th>
              <th style={{ width: 110 }}>
                <PrintCell>Harga / pcs</PrintCell>
              </th>
              <th style={{ width: 120 }}>
                <PrintCell>Total Harga</PrintCell>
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
                  <PrintCell align="right">{item ? formatRupiah(item.hargaSatuan) : null}</PrintCell>
                </td>
                <td>
                  <PrintCell align="right">{item ? formatRupiah(item.subtotal) : null}</PrintCell>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 flex justify-between gap-8">
          <div className="max-w-[55%] whitespace-pre-wrap">
            {tenant.bankInfo ? (
              <>
                <p>Pembayaran via transfer ke rekening</p>
                <p className="font-bold">{tenant.bankInfo}</p>
              </>
            ) : null}
            {tenant.invoiceFooterNote ? <p className="mt-3">{tenant.invoiceFooterNote}</p> : null}
          </div>
          <div className="min-w-[220px] text-right">
            <p>
              Sub Total <span className="inline-block w-28">{formatRupiah(invoice.subtotal)}</span>
            </p>
            {invoice.useDiskon ? (
              <p>
                Diskon <span className="inline-block w-28">-{formatRupiah(invoice.diskonAmount)}</span>
              </p>
            ) : null}
            {invoice.usePpn ? (
              <p>
                PPN {invoice.ppnRateApplied}% <span className="inline-block w-28">{formatRupiah(invoice.ppnAmount)}</span>
              </p>
            ) : null}
            <p className="text-base font-bold">
              TOTAL <span className="inline-block w-28">{formatRupiah(invoice.grandTotal)}</span>
            </p>
            {invoice.jumlahTerbayar > 0 && invoice.statusPembayaran !== "LUNAS" ? (
              <>
                <p>
                  Terbayar <span className="inline-block w-28">{formatRupiah(invoice.jumlahTerbayar)}</span>
                </p>
                <p className="text-base font-bold">
                  SISA <span className="inline-block w-28">{formatRupiah(Math.max(0, Math.round(invoice.grandTotal) - Math.round(invoice.jumlahTerbayar)))}</span>
                </p>
              </>
            ) : null}
            <div className="invoice-sign-box mt-4 border border-black p-3 text-center">
              <p>
                {tenant.kotaSurat}, {formatWibLong(invoice.tanggalInvoice)}
              </p>
              <div className="print-sign-gap" />
              <p>( {tenant.invoiceSignatory} )</p>
            </div>
          </div>
        </div>
      </article>
      </PrintPreviewFrame>
    </>
  );
}
