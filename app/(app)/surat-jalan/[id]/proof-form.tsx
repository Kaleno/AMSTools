"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import { ErrorText, SubmitButton } from "@/components/ui";
import { PROOF_FORMAT_ERROR } from "@/lib/proof-photo";
import { uploadProof, type ActionState } from "../actions";
import { compressProofFile } from "./compress-proof";

const initial: ActionState = { error: null };

function sameFile(a: File, b: File) {
  return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
}

export function ProofForm({ suratJalanId, hasPhotos }: { suratJalanId: string; hasPhotos: boolean }) {
  const [state, formAction] = useActionState(uploadProof.bind(null, suratJalanId), initial);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const prepared = useRef<File | null>(null);
  const applying = useRef(false);
  const busyRef = useRef(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  async function onPick(event: React.ChangeEvent<HTMLInputElement>) {
    if (applying.current || busyRef.current) return;
    const input = event.target;
    const file = input.files?.[0];
    if (!file) {
      prepared.current = null;
      setFileName(null);
      setPreview(null);
      return;
    }
    if (prepared.current && sameFile(file, prepared.current)) return;

    setLocalError(null);
    setFileName(null);
    setPreview(null);
    prepared.current = null;
    busyRef.current = true;
    setBusy(true);
    try {
      const compressed = await compressProofFile(file);
      const transfer = new DataTransfer();
      transfer.items.add(compressed);
      prepared.current = compressed;
      applying.current = true;
      input.files = transfer.files;
      applying.current = false;
      const assigned = input.files?.[0];
      if (!assigned || !sameFile(assigned, compressed)) {
        prepared.current = null;
        input.value = "";
        throw new Error("Foto tidak bisa disiapkan di browser ini.");
      }
      setFileName(compressed.name);
      setPreview(URL.createObjectURL(compressed));
    } catch (error) {
      applying.current = false;
      input.value = "";
      prepared.current = null;
      setLocalError(error instanceof Error ? error.message : PROOF_FORMAT_ERROR);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (busyRef.current || !prepared.current) {
      event.preventDefault();
      if (!busyRef.current) setLocalError("Pilih foto bukti terima.");
    }
  }

  return (
    <form action={formAction} className="space-y-3" onSubmit={onSubmit}>
      <ErrorText message={localError || state?.error} />
      {hasPhotos ? <p className="text-sm leading-relaxed text-slate-500">Tanggal diterima tidak berubah.</p> : null}
      <div className="min-w-0 space-y-3">
        <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center hover:border-steel hover:bg-steel-tint">
          <Camera className="h-6 w-6 text-steel" />
          <span className="mt-2 text-sm font-semibold text-slate-800">
            {busy ? "Menyiapkan foto..." : hasPhotos ? "Tambah foto bukti" : "Ambil atau pilih foto"}
          </span>
          <span className="mt-1 text-xs leading-relaxed text-slate-500">
            PNG, JPG, atau WebP, maksimal 10MB. Foto dikecilkan otomatis. Di ponsel, tombol ini membuka kamera.
          </span>
          <input
            name="bukti"
            type="file"
            accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
            capture="environment"
            required
            className="sr-only"
            onChange={onPick}
          />
        </label>
        {fileName ? <p className="break-all text-xs text-slate-500">{fileName}</p> : null}
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt="Pratinjau bukti"
            className="h-24 w-24 rounded-lg border border-slate-200 object-cover sm:h-28 sm:w-28"
          />
        ) : null}
        <div className={`[&_button]:min-h-10 [&_button]:w-full lg:[&_button]:w-auto ${busy ? "pointer-events-none opacity-60" : ""}`}>
          <SubmitButton>{hasPhotos ? "Unggah foto" : "Unggah dan tandai diterima"}</SubmitButton>
        </div>
      </div>
    </form>
  );
}
