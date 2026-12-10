import Image from "next/image";
import {
  LANDING_CATEGORY_ALTS,
  LANDING_CATEGORY_IMAGES,
  LANDING_CATEGORY_KEYS,
  LANDING_CATEGORY_LABELS,
  type LandingCategoryBlurbs,
} from "@/lib/landing-content";
import { SectionHeading } from "./section-heading";

export function LandingCategories({ categoryBlurbs }: { categoryBlurbs: LandingCategoryBlurbs }) {
  return (
    <section id="produk" className="scroll-mt-16 border-b border-slate-200 bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
        <SectionHeading
          eyebrow="Produk"
          title="Kategori supply"
          lead="Satu pemasok untuk kebutuhan pabrik, workshop, kontraktor, panel maker, dan proyek industri."
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:mt-14 lg:grid-cols-3">
          {LANDING_CATEGORY_KEYS.map((key) => (
            <li
              key={key}
              className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-steel-tint">
                <Image
                  src={LANDING_CATEGORY_IMAGES[key]}
                  alt={LANDING_CATEGORY_ALTS[key]}
                  fill
                  sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                  className="object-cover transition duration-300 group-hover:scale-[1.03] motion-reduce:transform-none"
                />
              </div>
              <div className="p-5">
                <h3 className="text-base font-semibold text-slate-900 sm:text-lg">
                  {LANDING_CATEGORY_LABELS[key]}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{categoryBlurbs[key]}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
