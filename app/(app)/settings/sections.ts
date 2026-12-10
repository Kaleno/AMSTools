export const SETTINGS_TABS = [
  { value: "profil", label: "Profil" },
  { value: "website", label: "Website" },
  { value: "operasional", label: "Operasional" },
  { value: "cetakan", label: "Cetakan" },
  { value: "akun", label: "Akun" },
  { value: "aplikasi", label: "Aplikasi" },
] as const;

export type SettingsTab = (typeof SETTINGS_TABS)[number]["value"];
export type SettingsSection = Exclude<SettingsTab, "aplikasi">;

export const SETTINGS_SECTIONS = [
  "profil",
  "website",
  "operasional",
  "cetakan",
  "akun",
] as const satisfies readonly SettingsSection[];

export function parseSettingsTab(raw: string | undefined): SettingsTab {
  const value = (raw ?? "").trim().toLowerCase();
  return SETTINGS_TABS.some((tab) => tab.value === value) ? (value as SettingsTab) : "profil";
}

export function isSettingsSection(value: string): value is SettingsSection {
  return (SETTINGS_SECTIONS as readonly string[]).includes(value);
}

export function settingsSaveLabel(section: SettingsSection) {
  switch (section) {
    case "profil":
      return "Simpan profil";
    case "website":
      return "Simpan website";
    case "operasional":
      return "Simpan operasional";
    case "cetakan":
      return "Simpan cetakan";
    case "akun":
      return "Simpan password";
  }
}

export function settingsSavedToast(section: SettingsSection) {
  switch (section) {
    case "profil":
      return "Profil tersimpan.";
    case "website":
      return "Teks website tersimpan.";
    case "operasional":
      return "Operasional tersimpan.";
    case "cetakan":
      return "Cetakan tersimpan.";
    case "akun":
      return "Password tersimpan.";
  }
}
