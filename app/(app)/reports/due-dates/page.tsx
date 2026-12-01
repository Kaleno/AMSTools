import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { hasPermission, requirePermission } from "@/lib/current-user";
import { addWibDays, daysDiffWib, formatWibLong, parseWibDate, wibDateString } from "@/lib/datetime";
import { formatRupiah } from "@/lib/format";
import { sisaTagihan } from "@/lib/payment";
import { dueDayLabel } from "@/lib/due-label";
import { dueDateTempoSql, dueInvoiceWhere } from "@/lib/report-filters";
import { filteredExportHref, filtersDiffer } from "@/lib/list-search";
import { queryReceivableTotals } from "@/lib/receivable-total";
import { pageWindow } from "@/lib/pagination";
import { ClickableRow } from "@/components/clickable-row";
import { FilterBar } from "@/components/filter-bar";
import { FilteredEmpty } from "@/components/filtered-empty";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { ListPager } from "@/components/list-pager";
import { EmptyState, ListSummary, PageHeader, TableWrap, moneyClass, tableClass, tdClass, thClass, theadClass } from "@/components/ui";
import { RecordPaymentButton } from "../../invoices/invoice-actions";

export default async function DueDatesPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; page?: string }>;
}) {
  const current = await requirePermission("canViewReports");
  const query = await searchParams;
  const filter = query.filter ?? "semua";
  const todayStr = wibDateString();
  const todayStart = parseWibDate(todayStr);
  const dueDays = current.tenant.dashboardDueDays;
  const weekEnd = addWibDays(todayStr, dueDays);
  const now = new Date();
  const canPay = hasPermission(current, "canManageInvoice");
  const where = dueInvoiceWhere(current.tenant.id, filter, todayStart, weekEnd);
  const filtered = filtersDiffer({ filter }, { filter: "semua" });
  const totals = await queryReceivableTotals(current.tenant.id, dueDateTempoSql(filter, todayStart, weekEnd));
  const paging = pageWindow(query.page, totals.count);
  const invoices =
    totals.count === 0
      ? []
      : await prisma.invoice.findMany({
          where,
          orderBy: [{ tanggalJatuhTempo: "asc" }, { id: "asc" }],
          skip: paging.skip,
          take: paging.take,
          include: { customer: true, createdBy: true },
        });
  const today = wibDateString();

  return (
    <div className="min-w-0">
      <PageHeader
        title="Jatuh tempo"
        description="Sisa piutang tempo. Pembayaran bisa dicatat sebagian sampai lunas."
      />

      <FilterBar
        tabs={{
          pathname: "/reports/due-dates",
          param: "filter",
          value: filter,
          options: [
            { value: "semua", label: "Semua belum lunas" },
            { value: "overdue", label: "Lewat jatuh tempo" },
            { value: "minggu", label: `${dueDays} hari ke depan` },
          ],
        }}
        exportHref={filteredExportHref("/reports/due-dates/export", { filter })}
      />

      {invoices.length === 0 ? (
        filtered ? (
          <FilteredEmpty title="Tidak ada piutang pada filter ini" resetHref="/reports/due-dates" />
        ) : (
          <EmptyState title="Belum ada piutang tempo" hint="Invoice tempo yang belum lunas akan muncul di sini." />
        )
      ) : (
        <>
          <ListSummary>
            {totals.count} invoice · sisa <span className="font-semibold tabular-nums text-slate-900">{formatRupiah(totals.sisa)}</span>
          </ListSummary>
          <div className="panel divide-y divide-slate-100 overflow-hidden md:hidden">
            {invoices.map((invoice) => {
              const days = invoice.tanggalJatuhTempo ? daysDiffWib(now, invoice.tanggalJatuhTempo) : 0;
              const sisa = sisaTagihan(invoice);
              return (
                <div key={invoice.id} className="space-y-2 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Link href={`/invoices/${invoice.id}`} className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{invoice.customer.namaPt}</p>
                      <p className="truncate text-xs text-slate-500">{invoice.noInvoice}</p>
                      <DueLabel days={days} />
                    </Link>
                    <p className="shrink-0 text-sm font-semibold tabular-nums">{formatRupiah(sisa)}</p>
                    <WhatsAppLink phone={invoice.customer.noTelp} pic={invoice.customer.picName} compact />
                  </div>
                  {canPay ? (
                    <div className="[&_button]:min-h-10 [&_button]:w-full">
                      <RecordPaymentButton id={invoice.id} remaining={sisa} today={today} fullWidth />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
          <div className="hidden md:block">
            <TableWrap>
              <table className={tableClass}>
                <thead className={theadClass}>
                  <tr>
                    <th className={thClass}>Invoice</th>
                    <th className={thClass}>Customer / PIC</th>
                    <th className={thClass}>Jatuh tempo</th>
                    <th className={thClass}>Selisih</th>
                    <th className={`${thClass} text-right`}>Sisa</th>
                    <th className={thClass} />
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => {
                    const days = invoice.tanggalJatuhTempo ? daysDiffWib(now, invoice.tanggalJatuhTempo) : 0;
                    const sisa = sisaTagihan(invoice);
                    return (
                      <ClickableRow key={invoice.id} href={`/invoices/${invoice.id}`}>
                        <td className={tdClass}>
                          <Link href={`/invoices/${invoice.id}`} className="font-semibold text-steel hover:text-steel-dark">
                            {invoice.noInvoice}
                          </Link>
                          <p className="text-xs text-slate-500">{formatWibLong(invoice.tanggalInvoice)}</p>
                        </td>
                        <td className={tdClass}>
                          <div className="flex items-start gap-2">
                            <div className="min-w-0">
                              <p>{invoice.customer.namaPt}</p>
                              <p className="text-xs text-slate-500">{invoice.customer.picName || "PIC belum diisi"}</p>
                            </div>
                            <WhatsAppLink phone={invoice.customer.noTelp} pic={invoice.customer.picName} compact />
                          </div>
                        </td>
                        <td className={tdClass}>{invoice.tanggalJatuhTempo ? formatWibLong(invoice.tanggalJatuhTempo) : "—"}</td>
                        <td className={tdClass}>
                          <DueLabel days={days} />
                        </td>
                        <td className={moneyClass}>
                          <p>{formatRupiah(sisa)}</p>
                          {invoice.jumlahTerbayar > 0 ? (
                            <p className="text-xs font-normal text-slate-500">dari {formatRupiah(invoice.grandTotal)}</p>
                          ) : null}
                        </td>
                        <td className={`${tdClass} text-right`}>
                          {canPay ? <RecordPaymentButton id={invoice.id} remaining={sisa} today={today} compact /> : null}
                        </td>
                      </ClickableRow>
                    );
                  })}
                </tbody>
              </table>
            </TableWrap>
          </div>
          <ListPager pathname="/reports/due-dates" paging={paging} params={{ filter }} />
        </>
      )}
    </div>
  );
}

function DueLabel({ days }: { days: number }) {
  const overdue = days < 0;
  return (
    <p className={`text-xs font-semibold ${overdue ? "text-rose-700" : "text-amber-700"}`}>
      {dueDayLabel(days)}
    </p>
  );
}
