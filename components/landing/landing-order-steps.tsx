import { ClipboardList, MessageCircle, ReceiptText, Truck, type LucideIcon } from "lucide-react";
import { LANDING_ORDER_STEPS } from "@/lib/landing-content";
import { SectionHeading } from "./section-heading";

const STEP_ICONS: LucideIcon[] = [MessageCircle, ClipboardList, ReceiptText, Truck];

export function LandingOrderSteps() {
  return (
    <section id="cara-pesan" className="scroll-mt-16 border-b border-slate-200 bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
        <SectionHeading
          eyebrow="Cara Pemesanan"
          title="Mudah dipesan, cepat diproses"
          lead="Empat langkah sederhana dari konsultasi hingga pengiriman."
        />

        <div className="relative mt-10 lg:mt-14">
          <div
            className="absolute bottom-2 left-6 top-2 w-px bg-steel-border lg:left-0 lg:right-0 lg:top-6 lg:h-px lg:w-auto"
            aria-hidden
          />
          <ol className="relative space-y-8 lg:grid lg:grid-cols-4 lg:gap-6 lg:space-y-0">
            {LANDING_ORDER_STEPS.map((step, index) => {
              const Icon = STEP_ICONS[index] ?? MessageCircle;
              return (
                <li key={step.title} className="relative flex gap-4 lg:flex-col lg:gap-5">
                  <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-steel-border bg-white text-steel shadow-sm">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                  </span>
                  <div className="min-w-0 pt-1 lg:pt-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-steel">
                      Langkah {String(index + 1).padStart(2, "0")}
                    </p>
                    <h3 className="mt-2 text-base font-semibold text-slate-900 sm:text-lg">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
