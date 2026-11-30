import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/current-user";
import { formatRupiah } from "@/lib/format";
import { sisaTagihan } from "@/lib/payment";
import { formatWibLong } from "@/lib/datetime";
import { FilterTabs } from "@/components/filter-tabs";
import { SearchField } from "@/components/search-field";
import { ClickableRow } from "@/components/clickable-row";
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
  const q = query.q?.trim() ?? "";
  const status = query.status ?? "aktif";
  const kirim = query.kirim ?? "semua";
  const where = {
    tenantId: current.tenant.id,
    ...(status === "aktif" ? { statusDokumen: "AKTIF" } : {}),
    ...(status === "void" ? { statusDokumen: "VOID" } : {}),
    ...(status === "belum" ? { statusDokumen: "AKTIF", statusPembayaran: { in: ["BELUM_LUNAS", "SEBAGIAN"] } } : {}),
    ...(status === "lunas" ? { statusDokumen: "AKTIF", statusPembayaran: "LUNAS" } : {}),
    ...(kirim === "belum" ? { statusPengiriman: "BELUM_DIKIRIM" } : {}),
    ...(kirim === "sebagian" ? { statusPengiriman: "SEBAGIAN" } : {}),
    ...(kirim === "terkirim" ? { statusPengiriman: "TERKIRIM" } : {}),
    ...(q
      ? {
          OR: [
            { noInvoice: { contains: q } },
            { customer: { namaPt: { contains: q } } },
            { noPo: { contains: q } },
          ],
        }
      : {}),
  };

  const summary = await prisma.invoice.aggregate({
    where,
    _sum: { grandTotal: true },
    _count: { _all: true },
  });
  const totalCount = summary._count._all;
  const total = summary._sum.grandTotal ?? 0;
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

  return (
    <div>
      <PageHeader
        title="Invoice"
        description="Cash langsung lunas. Tempo bisa dicatat bertahap sampai lunas."
        action={<PrimaryLink href="/invoices/new">Buat Invoice</PrimaryLink>}
      />

      <div className="mb-4 flex flex-col gap-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <FilterTabs
            pathname="/invoices"
            param="status"
            value={status}
            keep={{ q, kirim }}
            options={[
              { value: "aktif", label: "Aktif" },
              { value: "belum", label: "Belum lunas" },
              { value: "lunas", label: "Lunas" },
              { value: "void", label: "Batal" },
              { value: "semua", label: "Semua" },
            ]}
          />
          <Suspense fallback={<div className="h-9 w-full rounded-lg bg-slate-100 sm:w-72" />}>
            <SearchField placeholder="Cari nomor, customer, atau PO" />
          </Suspense>
        </div>
        <FilterTabs
          pathname="/invoices"
          param="kirim"
          value={kirim}
          keep={{ q, status }}
          options={[
            { value: "semua", label: "Semua kirim" },
            { value: "belum", label: "Belum dikirim" },
            { value: "sebagian", label: "Sebagian" },
            { value: "terkirim", label: "Terkirim" },
          ]}
        />
      </div>

      {invoices.length === 0 ? (
        q || status !== "aktif" || kirim !== "semua" ? (
          <EmptyState title="Tidak ada invoice pada filter ini" hint="Ubah pencarian atau pilih status lain." />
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
            {totalCount} invoice · <span className="font-semibold tabular-nums text-slate-900">{formatRupiah(total)}</span>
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
                  <col className="w-[23%]" />
                  <col className="w-[10%]" />
                  <col className="w-[15%]" />
                  <col className="w-[17%]" />
                  <col className="w-[11%]" />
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
                      <td className={listMoneyClass}>
                        <p>{formatRupiah(invoice.grandTotal)}</p>
                        {invoice.statusPembayaran === "SEBAGIAN" ? (
                          <p className="text-[11px] font-normal text-slate-500">Sisa {formatRupiah(sisaTagihan(invoice))}</p>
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
