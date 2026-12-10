import Image from "next/image";
import { Building2, Factory, HardHat, PanelTop, Settings, Wrench, type LucideIcon } from "lucide-react";
import { LANDING_SERVICES } from "@/lib/landing-content";
import { SectionHeading } from "./section-heading";

const SERVICE_ICONS: LucideIcon[] = [Factory, Wrench, HardHat, PanelTop, Settings, Building2];

export function LandingServices() {
  return (
    <section id="layanan" className="scroll-mt-16 border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
        <SectionHeading
          eyebrow="Layanan"
          title="Layanan kami"
          lead="Kami siap memenuhi kebutuhan industri Anda."
        />
        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-2 lg:items-center lg:gap-14">
          <ul className="grid grid-cols-2 gap-3 sm:gap-4">
            {LANDING_SERVICES.map((service, index) => {
              const Icon = SERVICE_ICONS[index] ?? Settings;
              return (
                <li
                  key={service.title}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-steel-tint text-steel">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 sm:text-lg">{service.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{service.description}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="relative overflow-hidden rounded-xl border border-steel-border bg-steel-tint shadow-sm [clip-path:polygon(0_0,100%_0,100%_90%,88%_100%,0_100%)]">
            <div className="relative aspect-[4/3]">
              <Image
                src="/landing/layanan-industrial.jpg"
                alt="Teknisi dan operasional industrial supply"
                fill
                sizes="(min-width:1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
