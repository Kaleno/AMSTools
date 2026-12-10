"use client";

import { useActionState, useEffect, useState } from "react";
import type { Tenant } from "@prisma/client";
import { PasswordField } from "@/components/password-field";
import { PasswordInput } from "@/components/password-input";
import { InstallAppButton } from "@/components/install-app-button";
import {
  LANDING_CATEGORY_KEYS,
  LANDING_CATEGORY_LABELS,
  LANDING_DEFAULTS,
  parseLandingCategoryBlurbs,
  parseLandingHighlights,
  resolveLandingCopy,
} from "@/lib/landing-content";
import { logoMediaUrl } from "@/lib/media-url";
import { updateSettings, type ActionState } from "./actions";
import {
  settingsSaveLabel,
  settingsSavedToast,
  type SettingsSection,
  type SettingsTab,
} from "./sections";
import { ErrorText, Field, inputClass, SubmitButton, Toast } from "@/components/ui";

const initial: ActionState = { error: null };

export function SettingsForm({ tenant, tab }: { tenant: Tenant; tab: SettingsTab }) {
  const [state, formAction] = useActionState(updateSettings, initial);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const confirmTouched = password.length > 0 || confirmPassword.length > 0;

  useEffect(() => {
    setPassword("");
    setConfirmPassword("");
    setToast(null);
  }, [tab]);

  useEffect(() => {
    if (!state?.ok || !state.section) {
      if (!state?.ok) setToast(null);
      return;
    }
    setToast(settingsSavedToast(state.section));
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [state]);

  if (tab === "aplikasi") {
    return (
      <div className="max-w-3xl space-y-4 pb-24 lg:pb-0">
        <section className="panel space-y-4 p-4 lg:p-6">
          <h2 className="font-semibold text-slate-900">Aplikasi (PWA)</h2>
          <p className="text-sm text-slate-500">
            Pasang AMS Tools di layar utama perangkat agar cepat dibuka seperti aplikasi.
          </p>
          <InstallAppButton />
        </section>
      </div>
    );
  }

  const section = tab as SettingsSection;
  const saveLabel = settingsSaveLabel(section);

  return (
    <form action={formAction} className="max-w-3xl space-y-6 pb-24 lg:pb-0">
      <input type="hidden" name="section" value={section} />
      <ErrorText message={state?.error} />
      {toast ? <Toast message={toast} /> : null}

      {section === "profil" ? (
        <section className="panel space-y-4 p-4 lg:p-6">
          <h2 className="font-semibold text-slate-900">Profil perusahaan</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nama PT">
              <input name="namaPt" required defaultValue={tenant.namaPt} className={inputClass} />
            </Field>
            <Field label="Tagline">
              <input name="tagline" defaultValue={tenant.tagline ?? ""} className={inputClass} />
            </Field>
            <Field label="Telepon">
              <input name="telpPt" required defaultValue={tenant.telpPt} className={inputClass} />
            </Field>
            <Field label="NPWP">
              <input name="npwpPt" defaultValue={tenant.npwpPt ?? ""} className={inputClass} />
            </Field>
            <Field label="Kota surat">
              <input name="kotaSurat" defaultValue={tenant.kotaSurat} className={inputClass} />
            </Field>
            <Field label="Logo cetakan Invoice/SJ (PNG/JPG/WEBP, max 2MB)">
              <input name="logo" type="file" accept="image/png,image/jpeg,image/webp" className="text-sm" />
            </Field>
          </div>
          <p className="text-sm text-slate-500">
            Hanya untuk kop surat cetakan Invoice dan Surat Jalan. Tidak mengubah logo aplikasi (sidebar/login/PWA).
            Disarankan PNG transparan, lebar 800–1200px (horizontal atau persegi). Ukuran di kertas diatur cetakan, bukan
            resolusi file.
          </p>
          {tenant.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoMediaUrl(tenant.logoUrl, tenant.updatedAt)} alt="Logo PT" className="h-16 object-contain" />
          ) : null}
          <Field label="Alamat">
            <textarea name="alamatPt" required rows={3} defaultValue={tenant.alamatPt} className={inputClass} />
          </Field>
        </section>
      ) : null}

      {section === "website" ? (
        <section className="panel space-y-4 p-4 lg:p-6">
          <h2 className="font-semibold text-slate-900">Teks halaman website</h2>
          <p className="text-sm text-slate-500">
            Mengubah deskripsi di halaman publik `/` saja. Layout, warna, dan urutan section tidak bisa diubah di sini.
            Nama, alamat, dan telepon diambil dari tab Profil.
          </p>
          {(() => {
            const copy = resolveLandingCopy(tenant);
            const blurbs = parseLandingCategoryBlurbs(tenant.landingCategoryBlurbs);
            const highlightsValue = tenant.landingHighlights?.trim()
              ? tenant.landingHighlights
              : LANDING_DEFAULTS.highlights.join("\n");
            return (
              <>
                <Field label="Headline hero (slogan besar)">
                  <input
                    name="landingHeroHeadline"
                    defaultValue={copy.heroHeadline}
                    className={inputClass}
                  />
                </Field>
                <p className="text-xs text-slate-500">
                  Berbeda dari tagline di tab Profil (dipakai footer &amp; kop surat cetakan).
                </p>
                <Field label="Kalimat hero (Beranda)">
                  <textarea
                    name="landingHeroText"
                    rows={3}
                    defaultValue={copy.heroText}
                    className={inputClass}
                  />
                </Field>
                <Field label="Tentang kami">
                  <textarea
                    name="landingAboutText"
                    rows={6}
                    defaultValue={copy.aboutText}
                    className={inputClass}
                  />
                </Field>
                <Field label="Keunggulan (satu baris per item)">
                  <textarea
                    name="landingHighlights"
                    rows={6}
                    defaultValue={highlightsValue}
                    className={inputClass}
                  />
                </Field>
                <p className="text-xs text-slate-500">
                  Contoh saat ini: {parseLandingHighlights(highlightsValue).slice(0, 3).join(", ")}
                  …
                </p>
                <div className="space-y-3">
                  <p className="text-sm font-medium text-slate-800">Blurb kategori produk</p>
                  {LANDING_CATEGORY_KEYS.map((key) => (
                    <Field key={key} label={LANDING_CATEGORY_LABELS[key]}>
                      <textarea
                        name={`landingCategory_${key}`}
                        rows={2}
                        defaultValue={blurbs[key]}
                        className={inputClass}
                      />
                    </Field>
                  ))}
                </div>
                <Field label="Email publik (Kontak)">
                  <input
                    name="landingEmail"
                    type="email"
                    defaultValue={copy.email}
                    className={inputClass}
                  />
                </Field>
              </>
            );
          })()}
        </section>
      ) : null}

      {section === "operasional" ? (
        <section className="panel space-y-4 p-4 lg:p-6">
          <h2 className="font-semibold text-slate-900">Operasional</h2>
          <Field label="Jatuh tempo terdekat (hari)">
            <input
              name="dashboardDueDays"
              type="number"
              min={1}
              max={90}
              step={1}
              required
              defaultValue={tenant.dashboardDueDays}
              className={inputClass}
            />
          </Field>
          <p className="text-sm text-slate-500">
            Daftar di dashboard menampilkan tagihan yang sudah lewat, plus yang jatuh tempo dalam jumlah hari ini ke
            depan. Kartu “Jatuh tempo” dan filter laporan memakai angka yang sama.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="PPN default (%)">
              <input
                name="ppnPercentage"
                type="number"
                step="0.01"
                defaultValue={tenant.ppnPercentage}
                className={inputClass}
              />
            </Field>
            <Field label="Prefix nomor (contoh AMS/CKR/)">
              <input name="invoicePrefix" defaultValue={tenant.invoicePrefix} className={inputClass} />
            </Field>
            <Field label="Prefix kode produk (contoh PRD-)">
              <input name="productPrefix" defaultValue={tenant.productPrefix} className={inputClass} />
            </Field>
          </div>
          <p className="text-sm text-slate-500">
            Produk baru otomatis bernomor {tenant.productPrefix || "PRD-"}0001, 0002, dst. Bisa diubah saat input.
          </p>
        </section>
      ) : null}

      {section === "cetakan" ? (
        <section className="panel space-y-4 p-4 lg:p-6">
          <h2 className="font-semibold text-slate-900">Cetakan</h2>
          <Field label="Info rekening (Invoice)">
            <textarea name="bankInfo" rows={3} defaultValue={tenant.bankInfo ?? ""} className={inputClass} />
          </Field>
          <Field label="Nama penandatangan Invoice">
            <input name="invoiceSignatory" defaultValue={tenant.invoiceSignatory} className={inputClass} />
          </Field>
          <Field label="Catatan kaki Invoice">
            <textarea
              name="invoiceFooterNote"
              rows={2}
              defaultValue={tenant.invoiceFooterNote ?? ""}
              className={inputClass}
            />
          </Field>
          <Field label="Catatan kaki Surat Jalan">
            <textarea name="sjFooterNote" rows={2} defaultValue={tenant.sjFooterNote ?? ""} className={inputClass} />
          </Field>
        </section>
      ) : null}

      {section === "akun" ? (
        <section className="panel space-y-4 p-4 lg:p-6">
          <h2 className="font-semibold text-slate-900">Password Owner</h2>
          <p className="text-sm text-slate-500">
            Mengganti password wajib mengisi password saat ini. Menyimpan password baru mengakhiri sesi di perangkat
            lain.
          </p>
          <Field label="Password saat ini">
            <PasswordInput name="currentPassword" autoComplete="current-password" />
          </Field>
          <PasswordField name="newPassword" label="Password baru" onValueChange={setPassword} />
          <Field label="Ulangi password baru">
            <PasswordInput
              name="confirmPassword"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </Field>
          {confirmTouched ? (
            <p className={`text-xs ${password === confirmPassword ? "text-emerald-700" : "text-slate-500"}`}>
              {password === confirmPassword ? "Konfirmasi sama." : "Konfirmasi belum sama."}
            </p>
          ) : null}
        </section>
      ) : null}

      <div className="above-tabbar fixed inset-x-0 z-30 border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div className="[&_button]:w-full">
          <SubmitButton>{saveLabel}</SubmitButton>
        </div>
      </div>
      <div className="hidden lg:block">
        <SubmitButton>{saveLabel}</SubmitButton>
      </div>
    </form>
  );
}
