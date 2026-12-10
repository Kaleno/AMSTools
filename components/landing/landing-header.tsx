import Image from "next/image";
import Link from "next/link";
import { LANDING_NAV } from "@/lib/landing-content";
import { LandingMobileNav } from "./landing-mobile-nav";

export function LandingHeader({ namaPt, waHref }: { namaPt: string; waHref: string | null }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-steel-dark/95 text-white backdrop-blur">
      <div className="relative mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <a href="#beranda" className="flex min-w-0 shrink-0 items-center gap-2.5">
          <Image
            src="/images/logo-ams.png"
            alt={namaPt}
            width={120}
            height={48}
            className="h-8 w-auto max-w-[6.5rem] rounded-md object-contain sm:h-9"
            priority
          />
        </a>

        <nav className="hidden min-w-0 flex-1 lg:block" aria-label="Navigasi utama">
          <ul className="flex items-center justify-end gap-1">
            {LANDING_NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="inline-flex min-h-10 items-center rounded-md px-3 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li className="pl-2">
              <Link
                href="/login"
                className="inline-flex min-h-10 items-center rounded-lg border border-white/35 px-3.5 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                Login
              </Link>
            </li>
          </ul>
        </nav>

        <div className="ml-auto lg:hidden">
          <LandingMobileNav waHref={waHref} />
        </div>
      </div>
    </header>
  );
}
