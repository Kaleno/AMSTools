import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/current-user";
import { customerListWhere, filtersDiffer, searchParam } from "@/lib/list-search";
import { ActionMenu, ActionMenuLink } from "@/components/action-menu";
import { ClickableRow } from "@/components/clickable-row";
import { FilterBar } from "@/components/filter-bar";
import { FilteredEmpty } from "@/components/filtered-empty";
import { ListCard } from "@/components/list-card";
import { ListPager } from "@/components/list-pager";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { EmptyState, ListSummary, PageHeader, PrimaryLink, TableWrap, tableClass, tdClass, thClass, theadClass } from "@/components/ui";
import { pageWindow } from "@/lib/pagination";
import { DeleteCustomerButton } from "./delete-button";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const current = await requirePermission("canManageMasterData");
  const query = await searchParams;
  const q = searchParam(query.q);
  const where = customerListWhere(current.tenant.id, q);
  const totalCount = await prisma.customer.count({ where });
  const paging = pageWindow(query.page, totalCount);
  const customers =
    totalCount === 0
      ? []
      : await prisma.customer.findMany({
          where,
          orderBy: [{ namaPt: "asc" }, { id: "asc" }],
          skip: paging.skip,
          take: paging.take,
          include: { _count: { select: { invoices: true } } },
        });
  const filtered = filtersDiffer({}, {}, q);

  return (
    <div className="min-w-0">
      <PageHeader
        title="Customer"
        description="Master data pembeli, terisolasi per perusahaan."
        action={<PrimaryLink href="/customers/new">Tambah customer</PrimaryLink>}
      />
      <FilterBar searchPlaceholder="Cari nama PT, PIC, atau telepon" />
      {customers.length === 0 ? (
        filtered ? (
          <FilteredEmpty title="Tidak ada customer untuk pencarian ini" resetHref="/customers" />
        ) : (
          <EmptyState
            title="Belum ada customer"
            hint="Tambah PT pembeli beserta alamat pengiriman."
            action={<PrimaryLink href="/customers/new">Tambah customer</PrimaryLink>}
          />
        )
      ) : (
        <>
          <ListSummary>{totalCount} customer</ListSummary>
          <div className="space-y-2 lg:hidden">
            {customers.map((customer) => (
              <ListCard
                key={customer.id}
                href={`/customers/${customer.id}/edit`}
                label={`Ubah ${customer.namaPt}`}
                menu={<CustomerActions id={customer.id} blocked={customer._count.invoices > 0} />}
                footer={<WhatsAppLink phone={customer.noTelp} pic={customer.picName} />}
              >
                <p className="truncate font-semibold text-slate-900">{customer.namaPt}</p>
                {customer.email ? <p className="truncate text-xs text-slate-500">{customer.email}</p> : null}
                <p className="mt-2 line-clamp-3 text-sm text-slate-600">{customer.alamatPengiriman}</p>
              </ListCard>
            ))}
          </div>
          <div className="hidden lg:block">
            <TableWrap>
              <table className={tableClass}>
                <thead className={theadClass}>
                  <tr>
                    <th className={thClass}>Customer</th>
                    <th className={thClass}>PIC / Telp</th>
                    <th className={thClass}>Alamat</th>
                    <th className={thClass}>
                      <span className="sr-only">Aksi</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <ClickableRow key={customer.id} href={`/customers/${customer.id}/edit`}>
                      <td className={tdClass}>
                        <Link href={`/customers/${customer.id}/edit`} className="font-medium text-steel hover:text-steel-dark">
                          {customer.namaPt}
                        </Link>
                        {customer.email ? <p className="text-xs text-slate-500">{customer.email}</p> : null}
                      </td>
                      <td className={tdClass}>
                        <p>{customer.picName || "—"}</p>
                        <p className="text-xs text-slate-500">{customer.noTelp}</p>
                      </td>
                      <td className={`${tdClass} max-w-xs text-slate-600`}>
                        <p className="line-clamp-2">{customer.alamatPengiriman}</p>
                      </td>
                      <td className={`${tdClass} w-12 text-right`}>
                        <div className="flex justify-end">
                          <CustomerActions id={customer.id} blocked={customer._count.invoices > 0} />
                        </div>
                      </td>
                    </ClickableRow>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          </div>
          <ListPager pathname="/customers" paging={paging} params={{ q }} />
        </>
      )}
    </div>
  );
}

function CustomerActions({ id, blocked }: { id: string; blocked: boolean }) {
  return (
    <ActionMenu>
      <ActionMenuLink href={`/customers/${id}/edit`}>Ubah</ActionMenuLink>
      <DeleteCustomerButton id={id} disabled={blocked} menuItem />
    </ActionMenu>
  );
}
