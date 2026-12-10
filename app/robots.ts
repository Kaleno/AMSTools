import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const appUrl = process.env.APP_URL?.replace(/\/$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/settings", "/companies", "/api"],
    },
    sitemap: appUrl ? `${appUrl}/sitemap.xml` : undefined,
  };
}
