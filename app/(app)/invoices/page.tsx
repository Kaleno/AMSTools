import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/current-user";
import { formatRupiah } from "@/lib/format";
import { sisaTagihan } from "@/lib/payment";
import { formatWibLong } from "@/lib/datetime";
import { filtersDiffer, invoiceListWhere, searchParam } from "@/lib/list-search";
import { ClickableRow } from "@/components/clickable-row";
import { FilterBar } from "@/components/filter-bar";
import { FilteredEmpty } from "@/components/filtered-empty";
import { EmptyState, ListSummary, PageHeader, PrimaryLink, TableWrap } from "@/components/ui";
import { ListPager } from "@/components/list-pager";
import { pageWindow } from "@/lib/pagination";
import { ListPayBadge, ListShipBadge } from "./invoice-badges";

const listHeadClass =
  "whitespace-nowrap bg-slate-50 px-1.5 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500 xl:px-2";
const listHeadRightClass =
  "whitespace-nowrap bg-slate-50 px-1.5 py-2 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500 xl:px-2";
const listCellClass =
  "overflow-hidden px-1.5 py-2 align-middle text-[12px] leading-tight text-slate-700 xl:px-2 xl:text-[13px]";
const listMoneyClass =
  "overflow-hidden whitespace-nowrap px-1.5 py-2 text-right text-[12px] font-semibold tabular-nums leading-tight text-slate-900 xl:px-2 xl:text-[13px]";

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; kirim?: string; page?: string }>;
}) {
  const current = await requirePermission("canManageInvoice");
  const query = await searchParams;
  const q = searchParam(query.q);
  const status = query.status ?? "aktif";
  const kirim = query.kirim ?? "semua";
  const where = invoiceListWhere(current.tenant.id, status, kirim, q);
  const filtered = filtersDiffer({ status, kirim }, { status: "aktif", kirim: "semua" }, q);

  // Count only for the pager — avoid sum-scanning the whole filtered set on every load.
  const totalCount = await prisma.invoice.count({ where });
  const paging = pageWindow(query.page, totalCount);
  const invoices =
    totalCount === 0
      ? []
      : await prisma.invoice.findMany({
          where,
          orderBy: [{ tanggalInvoice: "desc" }, { id: "desc" }],
          skip: paging.skip,
          take: paging.take,
          include: { customer: true },
        });
  const pageTotal = invoices.reduce((sum, invoice) => sum + invoice.grandTotal, 0);

  return (
    <div className="min-w-0">
      <PageHeader
        title="Invoice"
        description="Cash langsung lunas. Tempo bisa dicatat bertahap sampai lunas."
        action={<PrimaryLink href="/invoices/new">Buat Invoice</PrimaryLink>}
      />

      <FilterBar
        searchPlaceholder="Cari no invoice/PO (awalan) atau customer"
        selects={[
          {
            param: "status",
            label: "Status",
            value: status,
            options: [
              { value: "aktif", label: "Aktif" },
              { value: "belum", label: "Belum lunas" },
              { value: "lunas", label: "Lunas" },
              { value: "void", label: "Batal" },
              { value: "semua", label: "Semua" },
            ],
          },
          {
            param: "kirim",
            label: "Pengiriman",
            value: kirim,
            options: [
              { value: "semua", label: "Semua" },
              { value: "belum", label: "Belum dikirim" },
              { value: "sebagian", label: "Sebagian" },
              { value: "terkirim", label: "Terkirim" },
            ],
          },
        ]}
      />

      {invoices.length === 0 ? (
        filtered ? (
          <FilteredEmpty title="Tidak ada invoice pada filter ini" resetHref="/invoices" />
        ) : (
          <EmptyState
            title="Belum ada invoice"
            hint="Buat invoice pertama dari customer dan produk master."
            action={<PrimaryLink href="/invoices/new">Buat Invoice</PrimaryLink>}
          />
        )
      ) : (
        <>
          <ListSummary>
            {totalCount} invoice · halaman ini{" "}
            <span className="font-semibold tabular-nums text-slate-900">{formatRupiah(pageTotal)}</span>
          </ListSummary>
          <div className="space-y-2 md:hidden">
            {invoices.map((invoice) => (
              <Link key={invoice.id} href={`/invoices/${invoice.id}`} className="panel block min-w-0 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{invoice.noInvoice}</p>
                    <p className="truncate whitespace-nowrap text-xs text-slate-500">
                      {invoice.noPo ? invoice.noPo : <span className="text-slate-400">—</span>}
                    </p>
                    <p className="truncate text-sm text-slate-600">{invoice.customer.namaPt}</p>
                    <p className="mt-1 text-xs text-slate-500">{formatWibLong(invoice.tanggalInvoice)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold tabular-nums text-slate-900">{formatRupiah(invoice.grandTotal)}</p>
                    {invoice.statusPembayaran === "SEBAGIAN" ? (
                      <p className="text-xs text-slate-500">Sisa {formatRupiah(sisaTagihan(invoice))}</p>
                    ) : null}
                  </div>
                </div>
                <div className="mt-3 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <span className="text-[11px] text-slate-400">Bayar:</span>
                    <ListPayBadge dokumen={invoice.statusDokumen} status={invoice.statusPembayaran} />
                  </span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <span className="text-[11px] text-slate-400">Kirim:</span>
                    <ListShipBadge dokumen={invoice.statusDokumen} status={invoice.statusPengiriman} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <div className="hidden md:block">
            <TableWrap>
              <table className="w-full table-fixed border-collapse text-left">
                <colgroup>
                  <col className="w-[20%]" />
                  <col className="w-[9%]" />
                  <col className="w-[13%]" />
                  <col className="w-[16%]" />
                  <col className="w-[18%]" />
                  <col className="w-[12%]" />
                  <col className="w-[12%]" />
                </colgroup>
                <thead>
                  <tr>
                    <th className={listHeadClass}>No. Inv</th>
                    <th className={listHeadClass}>No. PO</th>
                    <th className={listHeadClass}>Customer</th>
                    <th className={listHeadClass}>Tanggal</th>
                    <th className={listHeadRightClass}>Total</th>
                    <th className={listHeadClass}>Bayar</th>
                    <th className={listHeadClass}>Kirim</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => (
                    <ClickableRow key={invoice.id} href={`/invoices/${invoice.id}`}>
                      <td className={`${listCellClass} whitespace-nowrap`}>
                        <Link
                          href={`/invoices/${invoice.id}`}
                          title={invoice.noInvoice}
                          className="block truncate font-semibold tabular-nums text-steel hover:text-steel-dark"
                        >
                          {invoice.noInvoice}
                        </Link>
                      </td>
                      <td className={`${listCellClass} whitespace-nowrap`}>
                        {invoice.noPo ? (
                          <span className="inline-block max-w-[7.5rem] truncate align-bottom" title={invoice.noPo}>
                            {invoice.noPo}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className={listCellClass}>
                        <p className="truncate" title={invoice.customer.namaPt}>
                          {invoice.customer.namaPt}
                        </p>
                      </td>
                      <td className={`${listCellClass} whitespace-nowrap tabular-nums`} title={formatWibLong(invoice.tanggalInvoice)}>
                        {formatWibLong(invoice.tanggalInvoice)}
                      </td>
                      <td className={listMoneyClass} title={formatRupiah(invoice.grandTotal)}>
                        <p>{formatRupiah(invoice.grandTotal)}</p>
                        {invoice.statusPembayaran === "SEBAGIAN" ? (
                          <p className="whitespace-normal text-[11px] font-normal text-slate-500">
                            Sisa {formatRupiah(sisaTagihan(invoice))}
                          </p>
                        ) : null}
                      </td>
                      <td className={`${listCellClass} whitespace-nowrap`}>
                        <ListPayBadge dokumen={invoice.statusDokumen} status={invoice.statusPembayaran} />
                      </td>
                      <td className={`${listCellClass} whitespace-nowrap`}>
                        <ListShipBadge dokumen={invoice.statusDokumen} status={invoice.statusPengiriman} />
                      </td>
                    </ClickableRow>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          </div>
          <ListPager pathname="/invoices" paging={paging} params={{ q, status, kirim }} />
        </>
      )}
    </div>
  );
}
