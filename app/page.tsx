import Link from "next/link";

import { HomeIcon, SearchIcon, ShieldIcon, UserIcon } from "@/components/icons";
import { MetricCard, SectionCard, StatusPill } from "@/components/ui";
import { absoluteUrl, buildPageMetadata } from "@/lib/site";

export const metadata = buildPageMetadata({
  title: "Smart Bill Invoice Curator | Secure invoice workflow",
  description:
    "Capture bills, validate AI extraction, and persist approved records into a private Postgres schema with app-level access controls.",
  path: "/",
});

const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Smart Bill Invoice Curator",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description:
    "Secure invoice intake, review, and archive workflows with private-schema Postgres persistence and human validation before save.",
  url: absoluteUrl("/"),
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "EUR",
  },
};

export default function HomePage() {
  return (
    <div className="page-stack">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

      <section className="landing-hero">
        <div className="landing-hero__copy">
          <p className="page-header__eyebrow">Private-by-default invoice operations</p>
          <h1 className="landing-hero__title">A responsive invoice workspace shaped by a simple, high-trust design system.</h1>
          <p className="page-header__description landing-hero__body">
            Smart Bill Invoice Curator pairs mobile capture, AI-assisted extraction, review, and archive-ready persistence with a
            private Postgres schema. The public pages remain indexable for trust and discovery while operational routes stay out of
            crawler scope and behind provider-based workspace controls when secure services are enabled.
          </p>
          <div className="cluster">
            <Link href="/dashboard" className="button button--primary">
              Open dashboard
            </Link>
            <Link href="/login" className="button button--ghost">
              Secure access
            </Link>
          </div>
          <div className="cluster">
            <StatusPill status="Private schema smart_bill_invoice_curator" subtle />
            <StatusPill status="Routed through server-side Postgres" subtle />
          </div>
          <p className="soft-note">
            Published by the Smart Bill Invoice Curator operations team. Updated <time dateTime="2026-04-20">April 20, 2026</time>.
          </p>
        </div>

        <div className="landing-hero__panel">
          <div className="landing-stat">
            <p className="section-card__eyebrow">Flow</p>
            <p className="landing-stat__value">Scan → Review → Bills → Archive</p>
            <p className="soft-note">A single responsive workspace keeps intake, exception handling, and ledger confirmation in one loop.</p>
          </div>
          <div className="landing-stat landing-stat--accent">
            <p className="section-card__eyebrow">Security</p>
            <p className="landing-stat__value">Browser roles never touch base tables</p>
            <p className="soft-note">
              Public metadata and trust pages are indexable. Database writes and live extraction stay on server-only boundaries.
            </p>
          </div>
          <div className="control-sample">
            <p className="section-card__eyebrow">Mobile shell</p>
            <div className="mini-nav" aria-hidden="true">
              <span className="mini-nav__item mini-nav__item--active">
                <HomeIcon />
              </span>
              <span className="mini-nav__item">
                <SearchIcon />
              </span>
              <span className="mini-nav__item">
                <UserIcon />
              </span>
            </div>
            <p className="soft-note">Bottom navigation stays thumb-friendly with 44px+ touch targets and a clear active state.</p>
          </div>
        </div>
      </section>

      <section className="metrics-grid">
        <MetricCard
          label="Private storage"
          value="Schema-isolated"
          detail="Base tables live in smart_bill_invoice_curator, not public."
          accent="emerald"
        />
        <MetricCard label="Responsive UX" value="Desktop + mobile" detail="Camera-first on phones and editorial tables on larger screens." />
        <MetricCard label="Trust surface" value="SEO ready" detail="Canonical metadata, sitemap, robots, OG images, and legal pages included." />
      </section>

      <section className="design-board">
        <SectionCard title="Design tokens" eyebrow="System">
          <div className="token-grid">
            <article className="token-card token-card--primary">
              <div className="token-card__header">
                <span>Primary</span>
                <strong>#059669</strong>
              </div>
              <div className="token-card__scale token-card__scale--primary" aria-hidden="true" />
            </article>
            <article className="token-card token-card--secondary">
              <div className="token-card__header">
                <span>Secondary</span>
                <strong>#334155</strong>
              </div>
              <div className="token-card__scale token-card__scale--secondary" aria-hidden="true" />
            </article>
            <article className="token-card token-card--tertiary">
              <div className="token-card__header">
                <span>Tertiary</span>
                <strong>#0EA5E9</strong>
              </div>
              <div className="token-card__scale token-card__scale--tertiary" aria-hidden="true" />
            </article>
            <article className="token-card token-card--neutral">
              <div className="token-card__header">
                <span>Neutral</span>
                <strong>#475569</strong>
              </div>
              <div className="token-card__scale token-card__scale--neutral" aria-hidden="true" />
            </article>
          </div>
        </SectionCard>

        <SectionCard title="Controls and readability" eyebrow="Patterns">
          <div className="control-grid">
            <div className="control-sample" aria-hidden="true">
              <p className="section-card__eyebrow">Buttons</p>
              <div className="cluster">
                <span className="button button--primary">Primary</span>
                <span className="button button--ghost">Secondary</span>
                <span className="button button--quiet">Outlined</span>
              </div>
            </div>
            <div className="control-sample">
              <p className="section-card__eyebrow">Search</p>
              <div className="search-field search-field--sample" aria-hidden="true">
                <div className="search-input search-input--static">Search invoices</div>
              </div>
            </div>
            <div className="control-sample">
              <p className="section-card__eyebrow">Workflow density</p>
              <div className="flow-bars" aria-hidden="true">
                <span className="flow-bars__bar flow-bars__bar--primary" />
                <span className="flow-bars__bar flow-bars__bar--secondary" />
                <span className="flow-bars__bar flow-bars__bar--tertiary" />
              </div>
              <p className="soft-note">
                The interface uses calm surfaces, deliberate color accents, and strong typography so finance operators can scan faster.
              </p>
            </div>
          </div>
        </SectionCard>
      </section>

      <section className="split-grid">
        <SectionCard title="Why it is built this way" eyebrow="Architecture">
          <div className="page-stack">
            <p className="soft-note">
              Enterprise finance apps usually keep their base tables on the narrowest possible surface. This implementation follows that
              pattern with a private schema, server-only database connectivity, same-origin route guards, and session-gated access when
              live services are enabled.
            </p>
            <ul className="tips-list">
              <li>Uploads run through bounded request validation and rate limiting.</li>
              <li>Auth0 is the primary login provider, with the old signed-cookie flow retained only for local fallback.</li>
              <li>Robots disallow operational routes while trust pages stay crawlable.</li>
            </ul>
          </div>
        </SectionCard>

        <SectionCard title="Who it is for" eyebrow="Operations">
          <div className="page-stack">
            <p className="soft-note">
              Small finance and operations teams that need faster invoice capture without turning the browser into a privileged data
              client. The UI stays lightweight, the content is indexable, and the actual ledger boundaries remain private.
            </p>
            <div className="cluster">
              <StatusPill status="WCAG-aware controls" subtle />
              <StatusPill status="Responsive mobile capture" subtle />
              <StatusPill status="Server-only persistence" subtle />
            </div>
            <div className="cluster">
              <Link href="/about" className="button button--ghost">
                Read architecture
              </Link>
              <Link href="/contact" className="button button--quiet">
                Contact operations
              </Link>
            </div>
          </div>
        </SectionCard>
      </section>
    </div>
  );
}
