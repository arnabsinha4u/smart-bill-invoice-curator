import type { Metadata } from "next";
import Link from "next/link";

import { SectionCard } from "@/components/ui";
import { buildPageMetadata } from "@/lib/site";

const baseMetadata = buildPageMetadata({
  title: "About | Smart Bill Invoice Curator",
  description:
    "Architecture, data boundaries, design rationale, and operating principles behind the Smart Bill Invoice Curator workspace.",
  path: "/about",
});

export const metadata: Metadata = {
  ...baseMetadata,
  authors: [{ name: "Smart Bill Invoice Curator operations team" }],
  openGraph: {
    ...(baseMetadata.openGraph || {}),
    type: "article",
    publishedTime: "2026-04-20T00:00:00.000Z",
    modifiedTime: "2026-04-20T00:00:00.000Z",
  },
  other: {
    "article:published_time": "2026-04-20T00:00:00.000Z",
    "article:modified_time": "2026-04-20T00:00:00.000Z",
  },
};

export default function AboutPage() {
  return (
    <div className="page-stack">
      <header className="page-header page-header--stacked">
        <div>
          <p className="page-header__eyebrow">About</p>
          <h1 className="page-header__title">A finance workflow shell with a private operational core.</h1>
          <p className="page-header__description">
            This project combines responsive invoice intake, AI-assisted extraction, and human review with a private-schema data model.
            The design goal is simple: make the workflow legible while keeping the sensitive boundaries narrow and explicit.
          </p>
          <p className="soft-note">
            Published by the Smart Bill Invoice Curator operations team. Updated <time dateTime="2026-04-20">April 20, 2026</time>.
          </p>
        </div>
      </header>

      <div className="split-grid">
        <SectionCard title="Architecture principles" eyebrow="Technical posture">
          <div className="page-stack">
            <ul className="tips-list">
              <li>Base tables live in the private `smart_bill_invoice_curator` schema.</li>
              <li>The app uses direct server-side Postgres access instead of exposing tables through browser-facing REST.</li>
              <li>Live extraction and secure database access can be gated behind an app-level session.</li>
            </ul>
            <p className="soft-note">
              The intent is to separate the public explanation layer from the operational data layer. Search engines and first-time users
              should be able to understand the product, while the actual invoice persistence surface remains narrow, auditable, and
              private by default.
            </p>
          </div>
        </SectionCard>

        <SectionCard title="User experience principles" eyebrow="Design">
          <ul className="tips-list">
            <li>A calm pale-blue system keeps totals, documents, and exceptions readable at a glance.</li>
            <li>Responsive layouts preserve the same flow on mobile capture and desktop review.</li>
            <li>Trust content, metadata, and legal pages are public while working routes stay non-indexable.</li>
          </ul>
        </SectionCard>
      </div>

      <SectionCard title="Implementation stack" eyebrow="Delivery">
        <div className="page-stack">
          <p className="soft-note">
            The app is built on Next.js App Router, React 19, plain CSS, optional Groq extraction, and direct Postgres persistence. It
            targets Vercel deployments while keeping local demo mode usable without a live database.
          </p>
          <p className="soft-note">
            The public site, metadata layer, and legal pages exist to keep the product understandable to search engines and operators,
            while the actual finance workflow remains intentionally private. That split is deliberate: SEO belongs to the public trust
            surface, not to the operational routes where invoice data is handled.
          </p>
          <div className="cluster">
            <Link href="/contact" className="button button--ghost">
              Contact operations
            </Link>
            <Link href="/privacy" className="button button--quiet">
              Read privacy policy
            </Link>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
