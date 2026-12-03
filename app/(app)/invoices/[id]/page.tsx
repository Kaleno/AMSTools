import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hasPermission, requirePermission } from "@/lib/current-user";
import { formatRupiah } from "@/lib/format";
import { formatWibLong, wibDateString } from "@/lib/datetime";
import { invoiceLocks } from "@/lib/invoice-lock";
import { sisaTagihan, sumPembayaran } from "@/lib/payment";
import { invoiceMenuActions } from "@/lib/invoice-primary-action";
import { hasRemaining, itemShipStatus, remainingByItem, suratJalanStatusLabel } from "@/lib/shipping";
import { CustomerBlock } from "@/components/customer-block";
import { detailActionPageClass } from "@/components/detail-action-bar";
import { BackLink, MetaGrid, PageHeader, StatusRow, TableWrap, moneyClass, tableClass, tdClass, thClass, theadClass, trClass } from "@/components/ui";
import { DocBadge, ItemShipBadge, PaymentBadge, ShipBadge } from "../invoice-badges";
import { InvoiceDetailActions } from "../invoice-detail-actions";

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const current = await requirePermission("canManageInvoice");
  const invoice = await prisma.invoice.findFirst({
    where: { id, tenantId: current.tenant.id },
    include: {
      customer: true,
      items: true,
      createdBy: true,
      lunasBy: true,
      pembayarans: { include: { createdBy: true }, orderBy: { tanggal: "asc" } },
      suratJalans: { include: { items: true }, orderBy: { urutan: "asc" } },
    },
  });
  if (!invoice) notFound();

  const locks = invoiceLocks(invoice);
  const remainRows = remainingByItem(invoice);
  const sisa = sisaTagihan(invoice);
  const paidFromRows = sumPembayaran(invoice.pembayarans);
  const missingPaymentRows =
    invoice.metodePembayaran === "CREDIT" && Math.round(invoice.jumlahTerbayar) > 0 && invoice.pembayarans.length === 0;
  const paymentMismatch =
    invoice.metodePembayaran === "CREDIT" &&
    invoice.pembayarans.length > 0 &&
    Math.round(invoice.jumlahTerbayar) !== paidFromRows;
  const zeroStuck =
    invoice.metodePembayaran === "CREDIT" &&
    Math.round(invoice.grandTotal) <= 0 &&
    invoice.statusPembayaran !== "LUNAS";
  const canPay = locks.canRecordPayment && !missingPaymentRows;
  const fullyShipped = !hasRemaining(invoice);
  const canCreateSj = hasPermission(current, "canManageSuratJalan") && invoice.statusDokumen !== "VOID" && !fullyShipped;
  const menuActions = invoiceMenuActions({
    voided: invoice.statusDokumen === "VOID",
    fullyShipped,
    canCreateSuratJalan: canCreateSj,
    canRecordPayment: canPay,
  });
  const today = wibDateString();
  const detailActions = (place: "header" | "sticky") => (
    <InvoiceDetailActions
      place={place}
      invoiceId={invoice.id}
      primary={menuActions.primary}
      showSuratJalan={menuActions.showSuratJalan}
      showPayment={menuActions.showPayment}
      canVoid={locks.canVoid}
      remaining={sisa}
      today={today}
    />
  );

  const meta = [
    { label: "Tanggal", value: formatWibLong(invoice.tanggalInvoice) },
    { label: "No. PO", value: invoice.noPo || "—" },
    { label: "Dibuat oleh", value: invoice.createdBy.name },
    {
      label: "Pembayaran",
      value: invoice.metodePembayaran === "CREDIT" ? "Tempo" : "Cash",
    },
  ];
  if (invoice.tanggalJatuhTempo) {
    meta.push({ label: "Jatuh tempo", value: formatWibLong(invoice.tanggalJatuhTempo) });
  }
  if (invoice.tanggalLunas) {
    meta.push({
      label: "Lunas",
      value: `${formatWibLong(invoice.tanggalLunas)}${invoice.lunasBy ? ` · ${invoice.lunasBy.name}` : ""}`,
    });
  }

  return (
    <div className={detailActionPageClass}>
      {detailActions("sticky")}
      <div className="min-w-0">
        <BackLink href="/invoices">Invoice</BackLink>
        <PageHeader
          showOnMobile
          title={invoice.noInvoice}
          description={invoice.customer.namaPt}
          action={detailActions("header")}
        />
        <StatusRow>
          <DocBadge status={invoice.statusDokumen} />
          <PaymentBadge metode={invoice.metodePembayaran} status={invoice.statusPembayaran} />
          <ShipBadge status={invoice.statusPengiriman} />
        </StatusRow>
        {locks.voidBlockMessage ? (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-500">{locks.voidBlockMessage}</p>
        ) : null}
      </div>

      <CustomerBlock
        title="Customer"
        name={invoice.customer.namaPt}
        pic={invoice.customer.picName}
        phone={invoice.customer.noTelp}
        address={invoice.customer.alamatPengiriman}
      />

      <MetaGrid items={meta} />

      <div className="panel overflow-hidden">
        <div className="divide-y divide-slate-100 lg:hidden">
          {invoice.items.map((item) => {
            const remain = remainRows.find((row) => row.id === item.id);
            return (
            <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">{item.namaProduk}</p>
                <p className="text-xs text-slate-500">
                  {item.qty} {item.satuan} × {formatRupiah(item.hargaSatuan)}
                </p>
                {remain ? (
                  <div className="mt-1">
                    <ItemShipBadge status={itemShipStatus(remain)} />
                  </div>
                ) : null}
              </div>
              <p className="text-sm font-semibold tabular-nums text-slate-900">{formatRupiah(item.subtotal)}</p>
            </div>
            );
          })}
        </div>
        <div className="hidden lg:block">
          <TableWrap>
            <table className={tableClass}>
              <thead className={theadClass}>
                <tr>
                  <th className={thClass}>Nama Barang</th>
                  <th className={thClass}>Qty</th>
                  <th className={thClass}>Satuan</th>
                  <th className={thClass}>Kirim</th>
                  <th className={`${thClass} text-right`}>Harga / pcs</th>
                  <th className={`${thClass} text-right`}>Total</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item) => {
                  const remain = remainRows.find((row) => row.id === item.id);
                  return (
                  <tr key={item.id} className={trClass}>
                    <td className={tdClass}>{item.namaProduk}</td>
                    <td className={`${tdClass} tabular-nums`}>{item.qty}</td>
                    <td className={tdClass}>{item.satuan}</td>
                    <td className={tdClass}>
                      {remain ? <ItemShipBadge status={itemShipStatus(remain)} /> : null}
                    </td>
                    <td className={moneyClass}>{formatRupiah(item.hargaSatuan)}</td>
                    <td className={moneyClass}>{formatRupiah(item.subtotal)}</td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </TableWrap>
        </div>
        <div className="space-y-1 border-t border-slate-100 px-5 py-4 text-sm">
          <div className="flex justify-end gap-8 text-slate-500">
            <span>Sub Total</span>
            <span className="w-32 text-right tabular-nums">{formatRupiah(invoice.subtotal)}</span>
          </div>
          {invoice.useDiskon ? (
            <div className="flex justify-end gap-8 text-slate-500">
              <span>Diskon</span>
              <span className="w-32 text-right tabular-nums">-{formatRupiah(invoice.diskonAmount)}</span>
            </div>
          ) : null}
          {invoice.usePpn ? (
            <div className="flex justify-end gap-8 text-slate-500">
              <span>PPN {invoice.ppnRateApplied}%</span>
              <span className="w-32 text-right tabular-nums">{formatRupiah(invoice.ppnAmount)}</span>
            </div>
          ) : null}
        </div>
        <div className="border-t border-slate-200 bg-slate-50 px-5 py-4">
          <div className="flex items-end justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total tagihan</span>
            <span className="text-2xl font-semibold tabular-nums tracking-tight text-slate-900">{formatRupiah(invoice.grandTotal)}</span>
          </div>
          {invoice.jumlahTerbayar > 0 ? (
            <div className="mt-2 flex items-end justify-between text-sm text-slate-600">
              <span>Terbayar</span>
              <span className="tabular-nums">{formatRupiah(invoice.jumlahTerbayar)}</span>
            </div>
          ) : null}
          {invoice.metodePembayaran === "CREDIT" && invoice.statusPembayaran !== "LUNAS" ? (
            <div className="mt-1 flex items-end justify-between text-sm font-semibold text-slate-900">
              <span>Sisa</span>
              <span className="tabular-nums">{formatRupiah(sisa)}</span>
            </div>
          ) : null}
        </div>
      </div>

      {invoice.catatan ? (
        <p className="panel px-5 py-4 text-sm text-slate-600">
          <span className="font-medium text-slate-800">Catatan. </span>
          {invoice.catatan}
        </p>
      ) : null}

      {invoice.metodePembayaran === "CREDIT" ? (
        <section className="panel p-5">
          <h2 className="mb-4 text-sm font-semibold text-slate-900">Pembayaran</h2>
          {zeroStuck ? (
            <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-sm leading-relaxed text-amber-800">
              Total tagihan Rp0, tetapi status masih belum lunas. Invoice ini tetap muncul di piutang sampai data diperbaiki.
            </p>
          ) : null}
          {paymentMismatch ? (
            <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-sm leading-relaxed text-amber-800">
              Jumlah terbayar di invoice ({formatRupiah(invoice.jumlahTerbayar)}) tidak sama dengan rincian pembayaran (
              {formatRupiah(paidFromRows)}). Angka ini perlu perbaikan data.
            </p>
          ) : null}
          {invoice.pembayarans.length === 0 ? (
            Math.round(invoice.grandTotal) <= 0 && invoice.statusPembayaran === "LUNAS" ? (
              <p className="text-sm leading-relaxed text-slate-600">
                Total tagihan Rp0, jadi invoice ini lunas tanpa pembayaran dan tidak masuk piutang.
              </p>
            ) : invoice.jumlahTerbayar > 0 ? (
              <p className="text-sm leading-relaxed text-slate-600">
                Terbayar {formatRupiah(invoice.jumlahTerbayar)}
                {invoice.tanggalLunas ? ` pada ${formatWibLong(invoice.tanggalLunas)}` : ""}. Rincian pembayaran belum tersimpan.
                {invoice.statusPembayaran !== "LUNAS"
                  ? " Pembayaran baru dan ubah total dikunci sampai data ini diperbaiki."
                  : ""}
              </p>
            ) : (
              <p className="text-sm text-slate-500">Belum ada pembayaran. DP dan pelunasan dicatat di sini.</p>
            )
          ) : (
            <ul className="divide-y divide-slate-100">
              {invoice.pembayarans.map((payment) => (
                <li key={payment.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium text-slate-800">{formatWibLong(payment.tanggal)}</p>
                    <p className="text-xs text-slate-500">
                      {payment.catatan || "Pembayaran"} · {payment.createdBy.name}
                    </p>
                  </div>
                  <p className="font-semibold tabular-nums text-slate-900">{formatRupiah(payment.jumlah)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      <section className="panel p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Pengiriman</h2>
          {canCreateSj ? (
            <Link href={`/invoices/${invoice.id}/surat-jalan/new`} className="text-sm font-medium text-steel hover:text-steel-dark">
              Buat Surat Jalan
            </Link>
          ) : null}
        </div>
        <div className="space-y-4">
          {remainRows.map((row) => {
            const pct = row.qty > 0 ? Math.min(100, Math.round((row.shipped / row.qty) * 100)) : 0;
            return (
              <div key={row.id}>
                <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                  <div className="flex min-w-0 items-center gap-2">
                    <p className="font-medium text-slate-800">{row.namaProduk}</p>
                    <ItemShipBadge status={itemShipStatus(row)} />
                  </div>
                  <p className="tabular-nums text-slate-500">
                    {row.shipped}/{row.qty} · sisa {row.remaining}
                  </p>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-steel" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-5 border-t border-slate-100 pt-4">
          {invoice.suratJalans.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada Surat Jalan.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {invoice.suratJalans.map((sj) => (
                <li key={sj.id} className="flex items-center justify-between gap-3">
                  <Link href={`/surat-jalan/${sj.id}`} className="min-w-0 break-all font-medium text-steel hover:text-steel-dark">
                    {sj.noSuratJalan}
                  </Link>
                  <span className={`shrink-0 text-xs ${sj.statusPengiriman === "BATAL" ? "font-medium text-rose-700" : "text-slate-500"}`}>
                    {suratJalanStatusLabel(sj.statusPengiriman)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
