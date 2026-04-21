import type { Metadata, Viewport } from "next";

import { AppShell } from "@/components/app-shell";
import { InvoiceAppProvider } from "@/components/invoice-app-provider";
import { absoluteUrl, getSiteUrl, siteDescription, siteName } from "@/lib/site";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: siteName,
  description: siteDescription,
  applicationName: siteName,
  authors: [{ name: "Smart Bill Invoice Curator operations team" }],
  creator: "Smart Bill Invoice Curator operations team",
  publisher: "Smart Bill Invoice Curator operations team",
  alternates: {
    canonical: absoluteUrl("/"),
  },
  openGraph: {
    title: siteName,
    description: siteDescription,
    url: absoluteUrl("/"),
    siteName,
    type: "website",
    images: [
      {
        url: absoluteUrl("/opengraph-image"),
        width: 1200,
        height: 630,
        alt: `${siteName} social preview`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description: siteDescription,
    images: [absoluteUrl("/twitter-image")],
  },
};

export const viewport: Viewport = {
  themeColor: "#d6e0f3",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="app-body">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <InvoiceAppProvider>
          <AppShell>{children}</AppShell>
        </InvoiceAppProvider>
      </body>
    </html>
  );
}
