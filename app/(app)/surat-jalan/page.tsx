import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/current-user";
import { formatWibLong } from "@/lib/datetime";
import { filtersDiffer, searchParam, suratJalanListWhere } from "@/lib/list-search";
import { ClickableRow } from "@/components/clickable-row";
import { FilterBar } from "@/components/filter-bar";
import { FilteredEmpty } from "@/components/filtered-empty";
import { EmptyState, ListSummary, PageHeader, TableWrap, tableClass, tdClass, thClass, theadClass } from "@/components/ui";
import { ListPager } from "@/components/list-pager";
import { pageWindow } from "@/lib/pagination";
import { DocBadge, ShipBadge } from "@/app/(app)/invoices/invoice-badges";
import { StatusBadge } from "@/components/status-badge";

export default async function SuratJalanListPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const current = await requirePermission("canManageSuratJalan");
  const query = await searchParams;
  const status = query.status ?? "semua";
  const q = searchParam(query.q);
  const where = suratJalanListWhere(current.tenant.id, status, q);
  const filtered = filtersDiffer({ status }, { status: "semua" }, q);
  const totalCount = await prisma.suratJalan.count({ where });
  const paging = pageWindow(query.page, totalCount);
  const rows =
    totalCount === 0
      ? []
      : await prisma.suratJalan.findMany({
          where,
          orderBy: [{ tanggalSuratJalan: "desc" }, { id: "desc" }],
          skip: paging.skip,
          take: paging.take,
          include: {
            invoice: {
              select: {
                noInvoice: true,
                statusDokumen: true,
                statusPengiriman: true,
                customer: { select: { namaPt: true } },
              },
            },
          },
        });

  return (
    <div className="min-w-0">
      <PageHeader title="Surat Jalan" description="Buat dari detail Invoice. Kirim sekaligus atau sebagian." />
      <FilterBar
        searchPlaceholder="Cari no SJ/PO (awalan) atau customer"
        select={{
          param: "status",
          label: "Status",
          value: status,
          options: [
            { value: "semua", label: "Semua" },
            { value: "dikirim", label: "Menunggu bukti" },
            { value: "diterima", label: "Diterima" },
            { value: "batal", label: "Batal" },
          ],
        }}
      />
      {rows.length === 0 ? (
        filtered ? (
          <FilteredEmpty title="Tidak ada surat jalan pada filter ini" resetHref="/surat-jalan" />
        ) : (
          <EmptyState title="Belum ada Surat Jalan" hint="Buka Invoice lalu pilih Buat Surat Jalan." />
        )
      ) : (
        <>
          <ListSummary>{totalCount} surat jalan</ListSummary>
          <div className="space-y-2 md:hidden">
            {rows.map((sj) => (
              <Link key={sj.id} href={`/surat-jalan/${sj.id}`} className="panel block min-w-0 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-all font-semibold text-slate-900">{sj.noSuratJalan}</p>
                    <p className="text-sm text-slate-600">{sj.invoice.customer.namaPt}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {sj.invoice.noInvoice} · {formatWibLong(sj.tanggalSuratJalan)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{invoiceRemainLabel(sj.invoice.statusPengiriman)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    {sj.invoice.statusDokumen === "VOID" ? <DocBadge status="VOID" /> : null}
                    <StatusPill status={sj.statusPengiriman} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="hidden md:block">
            <TableWrap>
              <table className={tableClass}>
                <thead className={theadClass}>
                  <tr>
                    <th className={thClass}>No. SJ</th>
                    <th className={thClass}>Invoice</th>
                    <th className={thClass}>Tujuan</th>
                    <th className={thClass}>Tanggal</th>
                    <th className={thClass}>SJ</th>
                    <th className={thClass}>Invoice kirim</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((sj) => (
                    <ClickableRow key={sj.id} href={`/surat-jalan/${sj.id}`}>
                      <td className={tdClass}>
                        <Link href={`/surat-jalan/${sj.id}`} className="font-semibold text-steel hover:text-steel-dark">
                          {sj.noSuratJalan}
                        </Link>
                      </td>
                      <td className={tdClass}>{sj.invoice.noInvoice}</td>
                      <td className={tdClass}>{sj.invoice.customer.namaPt}</td>
                      <td className={tdClass}>{formatWibLong(sj.tanggalSuratJalan)}</td>
                      <td className={tdClass}>
                        <div className="flex flex-wrap gap-1">
                          {sj.invoice.statusDokumen === "VOID" ? <DocBadge status="VOID" /> : null}
                          <StatusPill status={sj.statusPengiriman} />
                        </div>
                      </td>
                      <td className={tdClass}>
                        <div className="flex flex-col gap-1">
                          <ShipBadge status={sj.invoice.statusPengiriman} />
                          <span className="text-xs text-slate-500">{invoiceRemainLabel(sj.invoice.statusPengiriman)}</span>
                        </div>
                      </td>
                    </ClickableRow>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          </div>
          <ListPager pathname="/surat-jalan" paging={paging} params={{ status, q }} />
        </>
      )}
    </div>
  );
}

function invoiceRemainLabel(statusPengiriman: string) {
  if (statusPengiriman === "TERKIRIM") return "Invoice terkirim semua";
  if (statusPengiriman === "SEBAGIAN") return "Invoice belum terkirim semua";
  return "Invoice belum dikirim";
}

function StatusPill({ status }: { status: string }) {
  if (status === "BATAL") return <StatusBadge tone="rose">Batal</StatusBadge>;
  if (status === "DITERIMA") return <StatusBadge tone="green">Diterima</StatusBadge>;
  return <StatusBadge tone="steel">Dikirim</StatusBadge>;
}
