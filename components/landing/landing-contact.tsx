import { Mail, MapPin, Phone } from "lucide-react";
import { WhatsAppIcon } from "./whatsapp-icon";

export function LandingContact({
  telpPt,
  email,
  alamatPt,
  waHref,
}: {
  telpPt: string;
  email: string;
  alamatPt: string;
  waHref: string | null;
}) {
  return (
    <section id="kontak" className="scroll-mt-16 bg-steel-dark text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:px-8 lg:py-16">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/70 before:h-px before:w-6 before:bg-current">
            Kontak
          </p>
          <h2 className="mt-3 text-[1.75rem] font-bold tracking-tight sm:text-4xl">
            Siap memenuhi kebutuhan industri Anda?
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
            Kirim kebutuhan Anda — kami siap bantu penawaran, stok, dan pengiriman.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {waHref ? (
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-steel-dark shadow-sm hover:bg-steel-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <WhatsAppIcon className="h-4 w-4" />
                Chat WhatsApp
              </a>
            ) : null}
            <a
              href={`mailto:${email}`}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/40 px-6 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <Mail className="h-4 w-4" strokeWidth={1.75} />
              Email
            </a>
          </div>
        </div>

        <dl className="space-y-5 rounded-xl border border-white/10 bg-white/5 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
              <Phone className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">WhatsApp / Telp</dt>
              <dd className="mt-1">
                {waHref ? (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noreferrer"
                    className="break-all text-base font-semibold text-white hover:text-steel-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    {telpPt}
                  </a>
                ) : (
                  <span className="text-base font-semibold text-white">{telpPt}</span>
                )}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
              <Mail className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">Email</dt>
              <dd className="mt-1">
                <a
                  href={`mailto:${email}`}
                  className="break-all text-base font-semibold text-white hover:text-steel-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  {email}
                </a>
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
              <MapPin className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">Alamat</dt>
              <dd className="mt-1 whitespace-pre-line text-sm leading-relaxed text-white/80">{alamatPt}</dd>
            </div>
          </div>
        </dl>
      </div>
    </section>
  );
}
