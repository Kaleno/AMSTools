import type { LandingTenant } from "@/lib/landing-content";
import { resolveLandingCopy, waMeLink } from "@/lib/landing-content";
import { LandingAbout } from "./landing-about";
import { LandingCategories } from "./landing-categories";
import { LandingContact } from "./landing-contact";
import { LandingFooter } from "./landing-footer";
import { LandingHeader } from "./landing-header";
import { LandingHero } from "./landing-hero";
import { LandingOrderSteps } from "./landing-order-steps";
import { LandingServices } from "./landing-services";
import { LandingWhatsAppFab } from "./landing-whatsapp-fab";

export type { LandingTenant };

export function LandingPage({ tenant }: { tenant: LandingTenant }) {
  const copy = resolveLandingCopy(tenant);
  const wa = waMeLink(tenant.telpPt);

  return (
    <div className="min-h-dvh scroll-smooth bg-surface text-slate-900 motion-reduce:scroll-auto">
      <LandingHeader namaPt={tenant.namaPt} waHref={wa} />
      <main>
        <LandingHero
          namaPt={tenant.namaPt}
          headline={copy.heroHeadline}
          heroText={copy.heroText}
          waHref={wa}
        />
        <LandingAbout aboutText={copy.aboutText} highlights={copy.highlights} />
        <LandingCategories categoryBlurbs={copy.categoryBlurbs} />
        <LandingServices />
        <LandingOrderSteps />
        <LandingContact
          telpPt={tenant.telpPt}
          email={copy.email}
          alamatPt={tenant.alamatPt}
          waHref={wa}
        />
      </main>
      <LandingFooter namaPt={tenant.namaPt} tagline={copy.tagline} />
      <LandingWhatsAppFab waHref={wa} />
    </div>
  );
}
