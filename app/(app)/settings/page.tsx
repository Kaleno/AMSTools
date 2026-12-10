import { requireRoles } from "@/lib/current-user";
import { FilterTabs } from "@/components/filter-tabs";
import { PageHeader } from "@/components/ui";
import { SettingsForm } from "./settings-form";
import { parseSettingsTab, SETTINGS_TABS } from "./sections";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const current = await requireRoles(["OWNER"]);
  const query = await searchParams;
  const tab = parseSettingsTab(query.tab);

  return (
    <div className="pb-2">
      <PageHeader
        title="Pengaturan perusahaan"
        description="Profil, teks website, operasional, cetakan, akun, dan aplikasi."
      />
      <div className="mb-4 min-w-0 max-w-3xl overflow-x-auto">
        <FilterTabs pathname="/settings" param="tab" value={tab} options={[...SETTINGS_TABS]} />
      </div>
      <SettingsForm key={tab} tenant={current.tenant!} tab={tab} />
    </div>
  );
}
