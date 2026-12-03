import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRoles } from "@/lib/current-user";
import { adminListWhere, filtersDiffer, searchParam } from "@/lib/list-search";
import { ActionMenu, ActionMenuLink } from "@/components/action-menu";
import { ClickableRow } from "@/components/clickable-row";
import { FilterBar } from "@/components/filter-bar";
import { FilteredEmpty } from "@/components/filtered-empty";
import { ListCard } from "@/components/list-card";
import { ListPager } from "@/components/list-pager";
import { ResetPasswordButton } from "@/components/reset-password-button";
import { Badge, EmptyState, ListSummary, PageHeader, PrimaryLink, TableWrap, tableClass, tdClass, thClass, theadClass } from "@/components/ui";
import { pageWindow } from "@/lib/pagination";
import { ToggleAdminButton } from "./toggle-button";

export default async function AdminsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const current = await requireRoles(["OWNER"]);
  const query = await searchParams;
  const q = searchParam(query.q);
  const where = adminListWhere(current.tenant!.id, q);
  const totalCount = await prisma.user.count({ where });
  const paging = pageWindow(query.page, totalCount);
  const admins =
    totalCount === 0
      ? []
      : await prisma.user.findMany({
          where,
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          skip: paging.skip,
          take: paging.take,
        });
  const filtered = filtersDiffer({}, {}, q);

  return (
    <div className="min-w-0">
      <PageHeader
        title="Akun Admin"
        description="Staf operasional dengan izin menu per orang."
        action={<PrimaryLink href="/admins/new">Tambah Admin</PrimaryLink>}
      />
      <FilterBar searchPlaceholder="Cari nama atau email" />
      {admins.length === 0 ? (
        filtered ? (
          <FilteredEmpty title="Tidak ada admin untuk pencarian ini" resetHref="/admins" />
        ) : (
          <EmptyState
            title="Belum ada Admin"
            hint="Tambah staf dan centang menu yang boleh diakses."
            action={<PrimaryLink href="/admins/new">Tambah Admin</PrimaryLink>}
          />
        )
      ) : (
        <>
          <ListSummary>{totalCount} akun admin</ListSummary>
          <div className="space-y-2 lg:hidden">
            {admins.map((admin) => (
              <ListCard
                key={admin.id}
                href={`/admins/${admin.id}/edit`}
                label={`Ubah ${admin.name}`}
                menu={<AdminActions id={admin.id} name={admin.name} isActive={admin.isActive} />}
              >
                <p className="truncate font-semibold text-slate-900">{admin.name}</p>
                <p className="truncate text-sm text-slate-600">{admin.email}</p>
                {admin.mustChangePassword ? <p className="text-xs text-amber-700">Menunggu ganti password</p> : null}
                <div className="mt-2">
                  <Badge active={admin.isActive} />
                </div>
              </ListCard>
            ))}
          </div>
          <div className="hidden lg:block">
            <TableWrap>
              <table className={tableClass}>
                <thead className={theadClass}>
                  <tr>
                    <th className={thClass}>Nama</th>
                    <th className={thClass}>Email</th>
                    <th className={thClass}>Status</th>
                    <th className={thClass}>
                      <span className="sr-only">Aksi</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {admins.map((admin) => (
                    <ClickableRow key={admin.id} href={`/admins/${admin.id}/edit`}>
                      <td className={tdClass}>
                        <Link href={`/admins/${admin.id}/edit`} className="font-medium text-steel hover:text-steel-dark">
                          {admin.name}
                        </Link>
                      </td>
                      <td className={tdClass}>
                        <p>{admin.email}</p>
                        {admin.mustChangePassword ? <p className="text-xs text-amber-700">Menunggu ganti password</p> : null}
                      </td>
                      <td className={tdClass}>
                        <Badge active={admin.isActive} />
                      </td>
                      <td className={`${tdClass} w-12 text-right`}>
                        <div className="flex justify-end">
                          <AdminActions id={admin.id} name={admin.name} isActive={admin.isActive} />
                        </div>
                      </td>
                    </ClickableRow>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          </div>
          <ListPager pathname="/admins" paging={paging} params={{ q }} />
        </>
      )}
    </div>
  );
}

function AdminActions({ id, name, isActive }: { id: string; name: string; isActive: boolean }) {
  return (
    <ActionMenu>
      <ActionMenuLink href={`/admins/${id}/edit`}>Ubah</ActionMenuLink>
      <ResetPasswordButton userId={id} userName={name} menuItem />
      <ToggleAdminButton adminId={id} isActive={isActive} menuItem />
    </ActionMenu>
  );
}
