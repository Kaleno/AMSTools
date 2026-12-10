import Image from "next/image";
import {
  BadgeDollarSign,
  Boxes,
  CheckCircle2,
  Headset,
  PackageCheck,
  ShieldCheck,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "./section-heading";

const HIGHLIGHT_ICONS: LucideIcon[] = [
  Boxes,
  BadgeDollarSign,
  Truck,
  ShieldCheck,
  PackageCheck,
  Headset,
];

export function LandingAbout({ aboutText, highlights }: { aboutText: string; highlights: string[] }) {
  const aboutParagraphs = aboutText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section id="tentang" className="scroll-mt-16 border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-14">
          <div>
            <SectionHeading
              eyebrow="Tentang Kami"
              title="Mitra supply untuk operasional industri"
            />
            <div className="mt-6 max-w-2xl space-y-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              {aboutParagraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 48)}>{paragraph}</p>
              ))}
            </div>
          </div>
          <div className="relative overflow-hidden rounded-xl border border-steel-border bg-steel-tint shadow-sm [clip-path:polygon(0_0,100%_0,100%_90%,88%_100%,0_100%)]">
            <div className="relative aspect-[4/3]">
              <Image
                src="/landing/tentang-gudang.jpg"
                alt="Gudang industrial dengan rak barang siap kirim"
                fill
                sizes="(min-width:1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-14 lg:mt-20">
          <SectionHeading eyebrow="Keunggulan" title="Keunggulan kami" />
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-14 lg:grid-cols-3">
            {highlights.map((item, index) => {
              const Icon = HIGHLIGHT_ICONS[index] ?? CheckCircle2;
              return (
                <li
                  key={item}
                  className="flex flex-col items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-5"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-steel-tint text-steel">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                  </span>
                  <p className="text-base font-semibold text-slate-900 sm:text-lg">{item}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
