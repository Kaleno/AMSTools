import Image from "next/image";
import { WhatsAppIcon } from "./whatsapp-icon";

export function LandingHero({
  namaPt,
  headline,
  heroText,
  waHref,
}: {
  namaPt: string;
  headline: string;
  heroText: string;
  waHref: string | null;
}) {
  return (
    <section id="beranda" className="relative scroll-mt-16 overflow-hidden bg-gradient-to-br from-steel-dark to-steel text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
        aria-hidden
      />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:items-center lg:gap-14 lg:px-8 lg:py-28">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/70 before:h-px before:w-6 before:bg-current">
            {namaPt}
          </p>
          <h1 className="mt-3 max-w-xl text-[2.5rem] font-extrabold uppercase leading-[0.95] tracking-tight sm:text-5xl lg:text-[4rem]">
            {headline}
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/80 sm:text-lg">{heroText}</p>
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
            ) : (
              <a
                href="#kontak"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-steel-dark shadow-sm hover:bg-steel-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                Hubungi kami
              </a>
            )}
            <a
              href="#produk"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/40 px-6 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              Lihat Produk
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative overflow-hidden rounded-xl border border-white/15 bg-white/5 shadow-lg [clip-path:polygon(0_0,100%_0,100%_88%,92%_100%,0_100%)] sm:[clip-path:polygon(0_0,100%_0,100%_92%,86%_100%,0_100%)]">
            <div className="relative aspect-[16/10] lg:aspect-[4/5]">
              <Image
                src="/landing/hero-kolase.jpg"
                alt="Kolase produk industrial: tools, packaging, fastener, dan electrical"
                fill
                priority
                sizes="(min-width:1024px) 28rem, (min-width:640px) 28rem, 100vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
