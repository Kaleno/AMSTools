import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Copyright } from "@/components/copyright";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(0,1.05fr)_minmax(22rem,0.95fr)]">
      <section className="hidden flex-col bg-steel-dark px-14 py-12 text-white lg:flex xl:px-20">
        <div className="flex flex-1 flex-col justify-center">
          <Image
            src="/images/logo-ams.png"
            alt="PT Abadi Multi Supply Tekrindo"
            width={320}
            height={128}
            priority
            className="h-auto w-72 max-w-full rounded-xl object-contain"
          />
          <h1 className="mt-8 max-w-lg text-4xl font-semibold leading-tight tracking-tight">
            Invoice, surat jalan, dan piutang dalam satu meja kerja.
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/75">
            Catat tagihan, kirim barang, lalu catat pembayaran. Khusus pengguna yang sudah didaftarkan.
          </p>
        </div>
        <p className="pt-10 text-xs text-white/60">PT Abadi Multi Supply Tekrindo</p>
      </section>
      <section className="flex flex-col bg-surface px-4 py-10">
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-md">
            <div className="mb-8 flex flex-col items-center text-center lg:items-start lg:text-left">
              <Image
                src="/images/logo-ams.png"
                alt="PT Abadi Multi Supply Tekrindo"
                width={240}
                height={96}
                priority
                className="h-auto w-52 max-w-full object-contain lg:hidden"
              />
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-steel lg:mt-0">AMS Tools</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">Silakan login</h2>
              <p className="mt-1 text-sm text-slate-500">Gunakan email dan password yang terdaftar</p>
              <Link href="/" className="mt-3 text-sm font-medium text-steel hover:text-steel-dark">
                ← Beranda perusahaan
              </Link>
            </div>
            <div className="panel p-6 sm:p-8">
              <Suspense>
                <LoginForm />
              </Suspense>
            </div>
          </div>
        </div>
        <Copyright className="pt-6 text-center text-xs text-slate-400" />
      </section>
    </main>
  );
}
