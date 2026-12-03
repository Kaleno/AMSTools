"use client";

import { useActionState, useRef, useState } from "react";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { confirmProductImport, previewProductImport, type ImportState } from "./actions";
import { ErrorText, SubmitButton, secondaryButtonClass } from "@/components/ui";

const initial: ImportState = { error: null };

export function ProductImportForm({ templateHref }: { templateHref: string }) {
  const [previewState, previewAction] = useActionState(previewProductImport, initial);
  const [confirmState, confirmAction] = useActionState(confirmProductImport, initial);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const preview = previewState?.preview ?? [];
  const valid = preview.filter((row) => !row.error);
  const invalid = preview.filter((row) => row.error);

  return (
    <details className="panel group mb-4 open:pb-0">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">Impor produk</p>
          <p className="text-xs text-slate-500">Unggah .xlsx atau .csv, pratinjau, lalu simpan.</p>
        </div>
        <span className="shrink-0 text-xs font-medium text-steel group-open:hidden">Buka</span>
        <span className="hidden shrink-0 text-xs font-medium text-slate-500 group-open:inline">Tutup</span>
      </summary>

      <div className="space-y-3 border-t border-slate-100 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-xl text-xs leading-relaxed text-slate-500">
            Kode yang sudah ada di-update. Baris tanpa kode dapat nomor otomatis. Hapus produk tetap dari aplikasi.
          </p>
          <a href={templateHref} className={`${secondaryButtonClass} min-h-10 w-full justify-center sm:w-auto`}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Unduh template
          </a>
        </div>

        <form action={previewAction} className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            ref={fileRef}
            name="file"
            type="file"
            accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
            required
            className="sr-only"
            onChange={(event) => setFileName(event.target.files?.[0]?.name ?? null)}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className={`${secondaryButtonClass} min-h-10 w-full justify-center sm:min-w-[14rem] sm:flex-1 sm:justify-start`}
          >
            <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{fileName || "Pilih file Excel"}</span>
          </button>
          <div className="[&_button]:w-full sm:[&_button]:w-auto">
            <SubmitButton>Pratinjau</SubmitButton>
          </div>
        </form>

        {!fileName ? (
          <p className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
            Format: .xlsx atau .csv
          </p>
        ) : null}

        <ErrorText message={previewState?.error ?? confirmState?.error} />

        {preview.length > 0 ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              {valid.filter((row) => row.action === "create").length} baru ·{" "}
              {valid.filter((row) => row.action === "update").length} update · {invalid.length} error
            </p>
            <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 lg:hidden">
              {preview.map((row) => (
                <div key={`${row.line}-${row.kodeProduk}`} className="px-3 py-2.5 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 font-medium text-slate-900">{row.namaProduk || "—"}</p>
                    <span className={row.error ? "shrink-0 text-xs text-rose-700" : "shrink-0 text-xs text-emerald-700"}>
                      {row.error ? "Error" : row.action === "update" ? "Update" : "Baru"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Baris {row.line} · {row.kodeProduk || "tanpa kode"}
                  </p>
                  {row.error ? <p className="mt-1 text-xs text-rose-700">{row.error}</p> : null}
                </div>
              ))}
            </div>
            <div className="hidden max-h-64 overflow-auto rounded-lg border border-slate-200 text-sm lg:block">
              <table className="w-full text-left">
                <thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Baris</th>
                    <th className="px-3 py-2">Aksi</th>
                    <th className="px-3 py-2">Kode</th>
                    <th className="px-3 py-2">Nama</th>
                    <th className="px-3 py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.map((row) => (
                    <tr key={`${row.line}-${row.kodeProduk}`} className="border-t border-slate-100">
                      <td className="px-3 py-2 tabular-nums">{row.line}</td>
                      <td className="px-3 py-2">{row.error ? "—" : row.action === "update" ? "Update" : "Baru"}</td>
                      <td className="px-3 py-2">{row.kodeProduk || "—"}</td>
                      <td className="px-3 py-2">{row.namaProduk || "—"}</td>
                      <td className={row.error ? "px-3 py-2 text-rose-700" : "px-3 py-2 text-emerald-700"}>
                        {row.error || "Siap"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {valid.length > 0 && previewState.importToken ? (
              <form action={confirmAction}>
                <input type="hidden" name="importToken" value={previewState.importToken} />
                <div className="[&_button]:w-full sm:[&_button]:w-auto">
                  <SubmitButton>Simpan {valid.length} baris valid</SubmitButton>
                </div>
              </form>
            ) : null}
          </div>
        ) : null}
      </div>
    </details>
  );
}
