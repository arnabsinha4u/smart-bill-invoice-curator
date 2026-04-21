import type { Metadata } from "next";

export const siteName = "Smart Bill Invoice Curator";
export const siteDescription =
  "Secure invoice intake, human-reviewed extraction, and archive-ready billing workflows for finance teams that need calm operations and clean records.";

export function getSiteUrl() {
  const localPort = process.env.PORT || "3000";
  const origin =
    process.env.SITE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    `http://localhost:${localPort}`;

  return origin.startsWith("http") ? origin : `https://${origin}`;
}

export function absoluteUrl(path = "/") {
  return new URL(path, getSiteUrl()).toString();
}

export function buildPageMetadata(input: {
  title: string;
  description: string;
  path: string;
}) {
  const metadata: Metadata = {
    title: input.title,
    description: input.description,
    alternates: {
      canonical: input.path,
    },
    openGraph: {
      title: input.title,
      description: input.description,
      url: input.path,
      siteName,
      type: "website",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${siteName} social preview`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: ["/twitter-image"],
    },
  };

  return metadata;
}
