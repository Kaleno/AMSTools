import type { Metadata } from "next";
import Script from "next/script";
import { redirect } from "next/navigation";
import { LandingPage } from "@/components/landing/landing-page";
import { getCurrentUser } from "@/lib/current-user";
import { LANDING_DEFAULT_HERO_HEADLINE, resolveLandingCopy } from "@/lib/landing-content";
import { prisma } from "@/lib/prisma";

const landingSelect = {
  namaPt: true,
  tagline: true,
  alamatPt: true,
  telpPt: true,
  landingHeroHeadline: true,
  landingHeroText: true,
  landingAboutText: true,
  landingHighlights: true,
  landingCategoryBlurbs: true,
  landingEmail: true,
} as const;

async function findLandingTenant() {
  const primary = await prisma.tenant.findFirst({
    where: { isActive: true, isLandingPrimary: true },
    orderBy: { updatedAt: "desc" },
    select: landingSelect,
  });
  if (primary) return primary;

  return prisma.tenant.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
    select: landingSelect,
  });
}

export async function generateMetadata(): Promise<Metadata> {
  const tenant = await findLandingTenant();
  if (!tenant) {
    return { title: "AMS Tools" };
  }

  const copy = resolveLandingCopy(tenant);
  const title = `${tenant.namaPt} — Industrial Supply`;
  const description = copy.heroText;
  const appUrl = process.env.APP_URL?.replace(/\/$/, "");
  const metadataBase = appUrl ? new URL(appUrl) : undefined;

  return {
    metadataBase,
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: "/landing/og-landing.jpg", width: 1200, height: 630, alt: LANDING_DEFAULT_HERO_HEADLINE }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/landing/og-landing.jpg"],
    },
  };
}

export default async function HomePage() {
  const current = await getCurrentUser();
  if (current) {
    if (current.user.mustChangePassword) redirect("/change-password");
    redirect("/dashboard");
  }

  const tenant = await findLandingTenant();
  if (!tenant) {
    redirect("/login");
  }

  const copy = resolveLandingCopy(tenant);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: tenant.namaPt,
    description: copy.heroText,
    telephone: tenant.telpPt,
    email: copy.email,
    address: tenant.alamatPt,
    logo: "/images/logo-ams.png",
    slogan: copy.heroHeadline,
  };

  return (
    <>
      <Script
        id="landing-org-jsonld"
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingPage tenant={tenant} />
    </>
  );
}
