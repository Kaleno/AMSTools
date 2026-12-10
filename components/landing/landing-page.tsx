import Image from "next/image";
import Link from "next/link";
import { Copyright } from "@/components/copyright";
import {
  LANDING_CATEGORY_KEYS,
  LANDING_CATEGORY_LABELS,
  resolveLandingCopy,
  waMeLink,
} from "@/lib/landing-content";

export type LandingTenant = {
  namaPt: string;
  tagline?: string | null;
  alamatPt: string;
  telpPt: string;
  landingHeroText?: string | null;
  landingAboutText?: string | null;
  landingHighlights?: string | null;
  landingCategoryBlurbs?: string | null;
  landingEmail?: string | null;
};

const nav = [
  { href: "#beranda", label: "Beranda" },
  { href: "#tentang", label: "Tentang" },
  { href: "#produk", label: "Produk" },
  { href: "#kontak", label: "Kontak" },
];

export function LandingPage({ tenant }: { tenant: LandingTenant }) {
  const copy = resolveLandingCopy(tenant);
  const wa = waMeLink(tenant.telpPt);
  const aboutParagraphs = copy.aboutText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="min-h-dvh bg-[#F7F9FC] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-steel-dark/95 text-white backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <a href="#beranda" className="flex min-w-0 shrink-0 items-center gap-2.5">
            <Image
              src="/images/logo-ams.png"
              alt={tenant.namaPt}
              width={120}
              height={48}
              className="h-8 w-auto max-w-[6.5rem] object-contain sm:h-9"
              priority
            />
          </a>
          <nav className="min-w-0 flex-1 overflow-x-auto">
            <ul className="flex items-center justify-end gap-0.5 sm:gap-1">
              {nav.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-md px-2.5 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white sm:px-3"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li className="pl-1 sm:pl-2">
                <Link
                  href="/login"
                  className="inline-flex min-h-10 shrink-0 items-center rounded-md border border-white/35 px-3 text-sm font-semibold text-white hover:bg-white/10 sm:px-3.5"
                >
                  Login
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main>
        <section
          id="beranda"
          className="scroll-mt-16 bg-gradient-to-br from-steel-dark via-[#024a96] to-steel text-white"
        >
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:gap-14 lg:py-24">
            <div className="min-w-0">
              <Image
                src="/images/logo-ams.png"
                alt={tenant.namaPt}
                width={360}
                height={144}
                className="h-auto w-56 max-w-full object-contain sm:w-64"
                priority
              />
              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-white/70">{copy.tagline}</p>
              <h1 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
                {tenant.namaPt}
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-white/80 sm:text-lg">{copy.heroText}</p>
              <div className="mt-9">
                <a
                  href="#kontak"
                  className="inline-flex min-h-11 items-center rounded-md bg-white px-5 text-sm font-semibold text-steel-dark hover:bg-steel-tint"
                >
                  Hubungi kami
                </a>
              </div>
            </div>
            <div className="hidden border-l border-white/20 pl-10 lg:block">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/55">Industrial supply</p>
              <ul className="mt-6 space-y-3 text-sm text-white/85">
                {copy.highlights.slice(0, 4).map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white/80" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="tentang" className="scroll-mt-16 border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-16">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Tentang</p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                  Mitra supply untuk operasional industri
                </h2>
                <div className="mt-6 max-w-2xl space-y-4 text-base leading-relaxed text-slate-600">
                  {aboutParagraphs.map((paragraph) => (
                    <p key={paragraph.slice(0, 48)}>{paragraph}</p>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Keunggulan</p>
                <ul className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
                  {copy.highlights.map((item, index) => (
                    <li key={item} className="flex items-baseline gap-4 py-3.5">
                      <span className="w-7 shrink-0 text-xs font-semibold tabular-nums text-steel">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-sm font-medium text-slate-800 sm:text-base">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="produk" className="scroll-mt-16 border-b border-slate-200 bg-[#F7F9FC]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Produk</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Kategori supply</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-500 sm:text-base">
              Satu pemasok untuk kebutuhan pabrik, workshop, kontraktor, panel maker, dan proyek industri.
            </p>
            <ul className="mt-10 grid gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-3">
              {LANDING_CATEGORY_KEYS.map((key, index) => (
                <li key={key} className="bg-white p-5 sm:p-6">
                  <p className="text-xs font-semibold tabular-nums tracking-wider text-steel">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <p className="mt-3 text-base font-semibold text-slate-900">{LANDING_CATEGORY_LABELS[key]}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{copy.categoryBlurbs[key]}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="kontak" className="scroll-mt-16 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">Kontak</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Hubungi tim kami</h2>
            <p className="mt-3 max-w-xl text-sm text-slate-500 sm:text-base">
              Kirim kebutuhan Anda — kami siap bantu penawaran, stok, dan pengiriman.
            </p>

            <div className="mt-10 border-t border-slate-200 pt-8">
              <dl className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">WhatsApp / Telp</dt>
                  <dd className="mt-2">
                    {wa ? (
                      <a
                        href={wa}
                        className="text-base font-semibold text-steel hover:text-steel-dark"
                        target="_blank"
                        rel="noreferrer"
                      >
                        {tenant.telpPt}
                      </a>
                    ) : (
                      <span className="text-base font-semibold text-slate-800">{tenant.telpPt}</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Email</dt>
                  <dd className="mt-2">
                    <a
                      href={`mailto:${copy.email}`}
                      className="break-all text-base font-semibold text-steel hover:text-steel-dark"
                    >
                      {copy.email}
                    </a>
                  </dd>
                </div>
                <div className="sm:col-span-2 lg:col-span-1">
                  <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Alamat</dt>
                  <dd className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{tenant.alamatPt}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-steel-dark text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="min-w-0">
            <p className="text-sm font-semibold">{tenant.namaPt}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.16em] text-white/55">{copy.tagline}</p>
          </div>
          <Copyright className="text-xs text-white/45" />
        </div>
      </footer>
    </div>
  );
}
