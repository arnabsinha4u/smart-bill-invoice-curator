import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/about", "/contact", "/privacy", "/login"],
      disallow: ["/api/", "/dashboard", "/bills", "/review", "/scan", "/archive"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
