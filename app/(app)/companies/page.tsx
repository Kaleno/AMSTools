import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/current-user";
import { companyListWhere, filtersDiffer, searchParam } from "@/lib/list-search";
import { ActionMenu, ActionMenuLink } from "@/components/action-menu";
import { ClickableRow } from "@/components/clickable-row";
import { FilterBar } from "@/components/filter-bar";
import { FilteredEmpty } from "@/components/filtered-empty";
import { ListCard } from "@/components/list-card";
import { ListPager } from "@/components/list-pager";
import { ResetPasswordButton } from "@/components/reset-password-button";
import { Badge, EmptyState, ListSummary, PageHeader, PrimaryLink, TableWrap, tableClass, tdClass, thClass, theadClass } from "@/components/ui";
import { pageWindow } from "@/lib/pagination";
import { ToggleStatusButton } from "./toggle-button";

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireSuperAdmin();
  const query = await searchParams;
  const q = searchParam(query.q);
  const where = companyListWhere(q);
  const totalCount = await prisma.tenant.count({ where });
  const paging = pageWindow(query.page, totalCount);
  const tenants =
    totalCount === 0
      ? []
      : await prisma.tenant.findMany({
          where,
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          skip: paging.skip,
          take: paging.take,
          include: { users: { where: { role: "OWNER" }, take: 1 } },
        });
  const filtered = filtersDiffer({}, {}, q);

  return (
    <div className="min-w-0">
      <PageHeader
        title="Perusahaan"
        description="Kelola akun Owner dan status tenant."
        action={<PrimaryLink href="/companies/new">Tambah perusahaan</PrimaryLink>}
      />
      <FilterBar searchPlaceholder="Cari nama PT" />
      {tenants.length === 0 ? (
        filtered ? (
          <FilteredEmpty title="Tidak ada perusahaan untuk pencarian ini" resetHref="/companies" />
        ) : (
          <EmptyState
            title="Belum ada perusahaan"
            hint="Buat PT pertama beserta akun Owner-nya."
            action={<PrimaryLink href="/companies/new">Tambah perusahaan</PrimaryLink>}
          />
        )
      ) : (
        <>
          <ListSummary>{totalCount} perusahaan</ListSummary>
          <div className="space-y-2 lg:hidden">
            {tenants.map((tenant) => {
              const owner = tenant.users[0];
              return (
                <ListCard
                  key={tenant.id}
                  href={`/companies/${tenant.id}/edit`}
                  label={`Ubah ${tenant.namaPt}`}
                  menu={<CompanyActions id={tenant.id} isActive={tenant.isActive} owner={owner} />}
                >
                  <p className="truncate font-semibold text-slate-900">{tenant.namaPt}</p>
                  <p className="truncate text-sm text-slate-600">{owner ? `${owner.name} · ${owner.email}` : tenant.telpPt}</p>
                  {owner?.mustChangePassword ? <p className="text-xs text-amber-700">Menunggu ganti password</p> : null}
                  <div className="mt-2">
                    <Badge active={tenant.isActive} />
                  </div>
                </ListCard>
              );
            })}
          </div>
          <div className="hidden lg:block">
            <TableWrap>
              <table className={tableClass}>
                <thead className={theadClass}>
                  <tr>
                    <th className={thClass}>Perusahaan</th>
                    <th className={thClass}>Owner</th>
                    <th className={thClass}>Status</th>
                    <th className={thClass}>
                      <span className="sr-only">Aksi</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tenants.map((tenant) => {
                    const owner = tenant.users[0];
                    return (
                      <ClickableRow key={tenant.id} href={`/companies/${tenant.id}/edit`}>
                        <td className={tdClass}>
                          <Link href={`/companies/${tenant.id}/edit`} className="font-medium text-steel hover:text-steel-dark">
                            {tenant.namaPt}
                          </Link>
                          <p className="text-xs text-slate-500">{tenant.telpPt}</p>
                        </td>
                        <td className={tdClass}>
                          <p>{owner?.name ?? "—"}</p>
                          <p className="text-xs text-slate-500">{owner?.email}</p>
                          {owner?.mustChangePassword ? <p className="text-xs text-amber-700">Menunggu ganti password</p> : null}
                        </td>
                        <td className={tdClass}>
                          <Badge active={tenant.isActive} />
                        </td>
                        <td className={`${tdClass} w-12 text-right`}>
                          <div className="flex justify-end">
                            <CompanyActions id={tenant.id} isActive={tenant.isActive} owner={owner} />
                          </div>
                        </td>
                      </ClickableRow>
                    );
                  })}
                </tbody>
              </table>
            </TableWrap>
          </div>
          <ListPager pathname="/companies" paging={paging} params={{ q }} />
        </>
      )}
    </div>
  );
}

function CompanyActions({
  id,
  isActive,
  owner,
}: {
  id: string;
  isActive: boolean;
  owner?: { id: string; name: string };
}) {
  return (
    <ActionMenu>
      <ActionMenuLink href={`/companies/${id}/edit`}>Ubah</ActionMenuLink>
      {owner ? <ResetPasswordButton userId={owner.id} userName={owner.name} menuItem /> : null}
      <ToggleStatusButton tenantId={id} isActive={isActive} menuItem />
    </ActionMenu>
  );
}
