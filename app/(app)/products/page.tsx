import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/current-user";
import { formatRupiah } from "@/lib/format";
import { filteredExportHref, filtersDiffer, productListWhere, searchParam } from "@/lib/list-search";
import { ActionMenu, ActionMenuLink } from "@/components/action-menu";
import { ClickableRow } from "@/components/clickable-row";
import { FilterBar } from "@/components/filter-bar";
import { FilteredEmpty } from "@/components/filtered-empty";
import { ListCard } from "@/components/list-card";
import { ListPager } from "@/components/list-pager";
import { EmptyState, ListSummary, PageHeader, PrimaryLink, TableWrap, moneyClass, tableClass, tdClass, thClass, theadClass } from "@/components/ui";
import { pageWindow } from "@/lib/pagination";
import { DeleteProductButton } from "./delete-button";
import { ProductImportForm } from "./import-form";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const current = await requirePermission("canManageMasterData");
  const query = await searchParams;
  const q = searchParam(query.q);
  const where = productListWhere(current.tenant.id, q);
  const totalCount = await prisma.product.count({ where });
  const paging = pageWindow(query.page, totalCount);
  const products =
    totalCount === 0
      ? []
      : await prisma.product.findMany({
          where,
          orderBy: [{ namaProduk: "asc" }, { id: "asc" }],
          skip: paging.skip,
          take: paging.take,
          include: { _count: { select: { invoiceItems: true } } },
        });
  const filtered = filtersDiffer({}, {}, q);

  return (
    <div className="min-w-0">
      <PageHeader
        showOnMobile
        title="Produk"
        description="Harga default bisa di-override saat buat Invoice."
        action={<PrimaryLink href="/products/new">Tambah produk</PrimaryLink>}
      />
      <ProductImportForm templateHref={filteredExportHref("/products/export", { q })} />
      <FilterBar searchPlaceholder="Cari nama atau kode" exportHref={filteredExportHref("/products/export", { q })} />
      {products.length === 0 ? (
        filtered ? (
          <FilteredEmpty title="Tidak ada produk untuk pencarian ini" resetHref="/products" />
        ) : (
          <EmptyState
            title="Belum ada produk"
            hint="Tambah barang yang biasa dijual."
            action={<PrimaryLink href="/products/new">Tambah produk</PrimaryLink>}
          />
        )
      ) : (
        <>
          <ListSummary>{totalCount} produk</ListSummary>
          <div className="space-y-2 md:hidden">
            {products.map((product) => (
              <ListCard
                key={product.id}
                href={`/products/${product.id}/edit`}
                label={`Ubah ${product.namaProduk}`}
                menu={<ProductActions id={product.id} blocked={product._count.invoiceItems > 0} />}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{product.namaProduk}</p>
                    <p className="truncate text-xs text-slate-500">{product.kodeProduk || product.satuan}</p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold tabular-nums text-slate-900">{formatRupiah(product.hargaDefault)}</p>
                </div>
              </ListCard>
            ))}
          </div>
          <div className="hidden md:block">
            <TableWrap>
              <table className={tableClass}>
                <thead className={theadClass}>
                  <tr>
                    <th className={thClass}>Produk</th>
                    <th className={thClass}>Satuan</th>
                    <th className={`${thClass} text-right`}>Harga default</th>
                    <th className={thClass}>
                      <span className="sr-only">Aksi</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <ClickableRow key={product.id} href={`/products/${product.id}/edit`}>
                      <td className={tdClass}>
                        <Link href={`/products/${product.id}/edit`} className="font-medium text-steel hover:text-steel-dark">
                          {product.namaProduk}
                        </Link>
                        {product.kodeProduk ? <p className="text-xs text-slate-500">{product.kodeProduk}</p> : null}
                      </td>
                      <td className={tdClass}>{product.satuan}</td>
                      <td className={moneyClass}>{formatRupiah(product.hargaDefault)}</td>
                      <td className={`${tdClass} w-12 text-right`}>
                        <div className="flex justify-end">
                          <ProductActions id={product.id} blocked={product._count.invoiceItems > 0} />
                        </div>
                      </td>
                    </ClickableRow>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          </div>
          <ListPager pathname="/products" paging={paging} params={{ q }} />
        </>
      )}
    </div>
  );
}

function ProductActions({ id, blocked }: { id: string; blocked: boolean }) {
  return (
    <ActionMenu>
      <ActionMenuLink href={`/products/${id}/edit`}>Ubah</ActionMenuLink>
      <DeleteProductButton id={id} disabled={blocked} menuItem />
    </ActionMenu>
  );
}
