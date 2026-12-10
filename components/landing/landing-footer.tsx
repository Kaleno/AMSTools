import Image from "next/image";
import { Copyright } from "@/components/copyright";
import { LANDING_NAV } from "@/lib/landing-content";

export function LandingFooter({ namaPt, tagline }: { namaPt: string; tagline: string }) {
  return (
    <footer className="border-t border-white/10 bg-steel-dark text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-start lg:justify-between lg:px-8">
        <div className="min-w-0">
          <Image
            src="/images/logo-ams.png"
            alt={namaPt}
            width={120}
            height={48}
            className="h-8 w-auto rounded-md object-contain"
          />
          <p className="mt-4 text-sm font-semibold">{namaPt}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.16em] text-white/70">{tagline}</p>
        </div>
        <nav aria-label="Tautan cepat">
          <ul className="flex flex-wrap gap-x-4 gap-y-2">
            {LANDING_NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="inline-flex min-h-10 items-center text-sm text-white/75 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
          <Copyright className="text-xs text-white/70" />
        </div>
      </div>
    </footer>
  );
}
