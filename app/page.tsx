import { redirect } from "next/navigation";
import { LandingPage } from "@/components/landing/landing-page";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

export default async function HomePage() {
  const current = await getCurrentUser();
  if (current) {
    if (current.user.mustChangePassword) redirect("/change-password");
    redirect("/dashboard");
  }

  const tenant = await prisma.tenant.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
    select: {
      namaPt: true,
      tagline: true,
      alamatPt: true,
      telpPt: true,
      landingHeroText: true,
      landingAboutText: true,
      landingHighlights: true,
      landingCategoryBlurbs: true,
      landingEmail: true,
    },
  });

  if (!tenant) {
    redirect("/login");
  }

  return <LandingPage tenant={tenant} />;
}
