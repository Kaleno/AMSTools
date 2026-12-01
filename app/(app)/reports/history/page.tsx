import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/current-user";
import { addWibDays, formatWibLong, parseWibDate, toDateInputValue, wibDateString, wibMonthRange } from "@/lib/datetime";
import { formatRupiah } from "@/lib/format";
import { historyInvoiceWhere } from "@/lib/report-filters";
import { HISTORY_MAX_RANGE_DAYS, filteredExportHref, filtersDiffer, inclusiveDaySpan } from "@/lib/list-search";
import { sumGrandTotal } from "@/lib/list-totals";
import { pageWindow } from "@/lib/pagination";
import { FilterBar } from "@/components/filter-bar";
import { FilteredEmpty } from "@/components/filtered-empty";
import { ListPager } from "@/components/list-pager";
import {
  EmptyState,
  ListSummary,
  PageHeader,
  TableWrap,
  moneyClass,
  tableClass,
  tdClass,
  thClass,
  theadClass,
  trClass,
} from "@/components/ui";
import { PaymentBadge } from "../../invoices/invoice-badges";

export default async function PurchaseHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string; from?: string; to?: string; page?: string }>;
}) {
  const current = await requirePermission("canViewReports");
  const query = await searchParams;
  const month = wibMonthRange();
  const defaultFrom = toDateInputValue(month.start);
  const defaultTo = wibDateString();
  let from = query.from || defaultFrom;
  let to = query.to || defaultTo;
  if (to < from) to = from;
  const rangeClamped = inclusiveDaySpan(from, to) > HISTORY_MAX_RANGE_DAYS;
  if (rangeClamped) {
    from = toDateInputValue(addWibDays(to, -(HISTORY_MAX_RANGE_DAYS - 1)));
  }
  const customerId = query.customerId ?? "";
  const today = wibDateString();
  const last30From = toDateInputValue(addWibDays(today, -29));
  const preset =
    from === defaultFrom && to === defaultTo ? "bulan" : from === last30From && to === today ? "30" : "";

  const rangeStart = parseWibDate(from);
  const rangeEnd = new Date(parseWibDate(to).getTime() + 24 * 60 * 60 * 1000);
  const where = historyInvoiceWhere(current.tenant.id, rangeStart, rangeEnd, customerId);

  const [customers, groups] = await Promise.all([
    prisma.customer.findMany({
      where: { tenantId: current.tenant.id },
      orderBy: { namaPt: "asc" },
    }),
    prisma.invoice.groupBy({
      by: ["customerId"],
      where,
      _count: { _all: true },
      _sum: { grandTotal: true },
      _max: { tanggalInvoice: true },
    }),
  ]);

  const names = new Map(customers.map((customer) => [customer.id, customer.namaPt]));
  const summaries = groups
    .map((group) => ({
      customerId: group.customerId,
      namaPt: names.get(group.customerId) ?? "—",
      count: group._count._all,
      total: group._sum.grandTotal ?? 0,
      last: group._max.tanggalInvoice ?? new Date(0),
    }))
    .sort((a, b) => b.total - a.total || a.namaPt.localeCompare(b.namaPt, "id") || a.customerId.localeCompare(b.customerId));
  const selected = customers.find((customer) => customer.id === customerId);
  const filtered = filtersDiffer(
    { customerId, from, to },
    { customerId: "", from: defaultFrom, to: defaultTo },
  );
  const total = sumGrandTotal(summaries.map((row) => ({ grandTotal: row.total })));
  const summaryPaging = pageWindow(customerId ? "1" : query.page, summaries.length);
  const summaryRows = customerId ? summaries : summaries.slice(summaryPaging.skip, summaryPaging.skip + summaryPaging.take);
  const detailPaging = pageWindow(query.page, customerId ? summaries.reduce((sum, row) => sum + row.count, 0) : 0);
  const invoices = customerId
    ? await prisma.invoice.findMany({
        where,
        orderBy: [{ tanggalInvoice: "desc" }, { id: "desc" }],
        skip: detailPaging.skip,
        take: detailPaging.take,
        include: { customer: true, items: true },
      })
    : [];

  return (
    <div className="min-w-0 pb-24 lg:pb-0">
      <PageHeader title="Riwayat pembelian" description="Ringkasan per customer dan harga historis invoice." />

      <FilterBar
        tabs={{
          pathname: "/reports/history",
          value: preset,
          keep: { customerId: customerId || undefined },
          options: [
            { value: "bulan", label: "Bulan ini", params: { from: defaultFrom, to: defaultTo } },
            { value: "30", label: "30 hari", params: { from: last30From, to: today } },
          ],
        }}
        select={{
          param: "customerId",
          label: "Customer",
          value: customerId,
          options: [
            { value: "", label: "Semua customer" },
            ...customers.map((customer) => ({ value: customer.id, label: customer.namaPt })),
          ],
        }}
        dates={[
          { param: "from", label: "Dari", value: from },
          { param: "to", label: "Sampai", value: to },
        ]}
        exportHref={filteredExportHref("/reports/history/export", { customerId, from, to })}
      />

      {rangeClamped ? (
        <p className="mb-3 text-sm text-amber-700">
          Rentang dibatasi maksimal {HISTORY_MAX_RANGE_DAYS} hari (dari {from} sampai {to}).
        </p>
      ) : null}

      {summaries.length === 0 ? (
        filtered ? (
          <FilteredEmpty title="Tidak ada pembelian pada rentang ini" resetHref="/reports/history" />
        ) : (
          <EmptyState title="Tidak ada pembelian pada rentang ini" hint="Belum ada invoice aktif pada bulan ini." />
        )
      ) : (
        <div className="space-y-8">
          <div>
            <ListSummary>
              {summaries.length} customer · <span className="font-semibold tabular-nums text-slate-900">{formatRupiah(total)}</span>
            </ListSummary>
            <div className="space-y-2 md:hidden">
              {summaryRows.map((row) => (
                <Link
                  key={row.customerId}
                  href={`/reports/history?customerId=${row.customerId}&from=${from}&to=${to}`}
                  className="panel flex min-w-0 items-center justify-between gap-3 p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{row.namaPt}</p>
                    <p className="text-xs text-slate-500">
                      {row.count} invoice · {formatWibLong(row.last)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold tabular-nums">{formatRupiah(row.total)}</p>
                </Link>
              ))}
            </div>
            <div className="hidden md:block">
              <TableWrap>
                <table className={tableClass}>
                  <thead className={theadClass}>
                    <tr>
                      <th className={thClass}>Customer</th>
                      <th className={thClass}>Frekuensi</th>
                      <th className={thClass}>Terakhir beli</th>
                      <th className={`${thClass} text-right`}>Nilai kumulatif</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summaryRows.map((row) => (
                      <tr key={row.customerId} className={trClass}>
                        <td className={tdClass}>
                          <Link
                            href={`/reports/history?customerId=${row.customerId}&from=${from}&to=${to}`}
                            className="font-semibold text-steel hover:text-steel-dark"
                          >
                            {row.namaPt}
                          </Link>
                        </td>
                        <td className={tdClass}>{row.count} invoice</td>
                        <td className={tdClass}>{formatWibLong(row.last)}</td>
                        <td className={moneyClass}>{formatRupiah(row.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrap>
            </div>
            {customerId ? null : (
              <ListPager pathname="/reports/history" paging={summaryPaging} params={{ from, to }} />
            )}
          </div>

          {selected ? (
            <section>
              <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-slate-900">Detail {selected.namaPt}</h2>
                  <p className="text-sm text-slate-500">Invoice aktif pada rentang filter.</p>
                </div>
                <Link href={`/reports/history?from=${from}&to=${to}`} className="text-sm font-medium text-steel hover:text-steel-dark">
                  Semua customer
                </Link>
              </div>
              <div className="space-y-3">
                {invoices.map((invoice) => (
                  <div key={invoice.id} className="panel p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <Link href={`/invoices/${invoice.id}`} className="font-semibold text-steel hover:text-steel-dark">
                          {invoice.noInvoice}
                        </Link>
                        <p className="text-xs text-slate-500">{formatWibLong(invoice.tanggalInvoice)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <PaymentBadge metode={invoice.metodePembayaran} status={invoice.statusPembayaran} />
                        <span className="font-semibold tabular-nums">{formatRupiah(invoice.grandTotal)}</span>
                      </div>
                    </div>
                    <div className="space-y-2 md:hidden">
                      {invoice.items.map((item) => (
                        <div key={item.id} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <div className="flex items-start justify-between gap-3">
                            <p className="min-w-0 font-medium text-slate-900">{item.namaProduk}</p>
                            <p className="shrink-0 font-semibold tabular-nums">{formatRupiah(item.subtotal)}</p>
                          </div>
                          <p className="text-xs text-slate-500">
                            {item.qty} {item.satuan} · {formatRupiah(item.hargaSatuan)}
                          </p>
                        </div>
                      ))}
                    </div>
                    <div className="hidden min-w-0 md:block">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                          <tr>
                            <th className="px-3 py-2 font-semibold">Produk</th>
                            <th className="px-3 py-2 font-semibold">Qty</th>
                            <th className="px-3 py-2 text-right font-semibold">Harga / pcs</th>
                            <th className="px-3 py-2 text-right font-semibold">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {invoice.items.map((item) => (
                            <tr key={item.id} className="border-t border-slate-100">
                              <td className="px-3 py-2 text-slate-700">{item.namaProduk}</td>
                              <td className="px-3 py-2 text-slate-700">
                                {item.qty} {item.satuan}
                              </td>
                              <td className="px-3 py-2 text-right tabular-nums text-slate-700">{formatRupiah(item.hargaSatuan)}</td>
                              <td className="px-3 py-2 text-right font-semibold tabular-nums text-slate-900">{formatRupiah(item.subtotal)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
              <ListPager pathname="/reports/history" paging={detailPaging} params={{ customerId, from, to }} />
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
