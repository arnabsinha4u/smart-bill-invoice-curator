"use client";

import Link from "next/link";

import { useInvoiceApp } from "@/components/invoice-app-provider";
import { MetricCard, PageHeader, SectionCard, StatusPill } from "@/components/ui";
import { formatCompactNumber, formatCurrency } from "@/lib/format";

export default function DashboardPage() {
  const { invoices, source, session } = useInvoiceApp();
  const activeInvoices = invoices.filter((invoice) => !invoice.archived);
  const archivedInvoices = invoices.filter((invoice) => invoice.archived);
  const recentInvoices = [...invoices].sort((a, b) => b.invoiceDate.localeCompare(a.invoiceDate)).slice(0, 4);
  const monthInvoices = invoices.filter((invoice) => invoice.invoiceDate.startsWith("2026-04"));

  const grossTotal = monthInvoices.reduce((sum, invoice) => sum + invoice.grossAmount, 0);
  const netTotal = monthInvoices.reduce((sum, invoice) => sum + invoice.netAmount, 0);
  const taxTotal = monthInvoices.reduce((sum, invoice) => sum + invoice.taxAmount, 0);
  const pendingCount = activeInvoices.filter((invoice) => invoice.status !== "Verified").length;
  const flaggedCount = activeInvoices.filter((invoice) => invoice.flagged).length;
  const protectedSurfaces = [session.protection.database ? "private database" : null, session.protection.extraction ? "live extraction" : null]
    .filter(Boolean)
    .join(" and ");

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Overview"
        title="A finance command surface with clearer operational signal."
        description="Track current totals, recent invoice activity, review debt, and protected-service posture across desktop and mobile."
        actions={
          <>
            <Link href="/scan" className="button button--primary">
              Start capture
            </Link>
            <Link href="/archive" className="button button--ghost">
              Open archive
            </Link>
          </>
        }
      />

      <section className="hero-panel">
        <div className="page-stack">
          <div className="page-stack">
            <p className="page-header__eyebrow">Financial summary</p>
            <h2 className="hero-panel__title">April 2026 stays readable at a glance.</h2>
            <p className="hero-panel__body">
              The dashboard foregrounds current exposure, open review work, and recent documents without exposing the browser to direct
              database access. Every amount is normalized to EUR and the persistence boundary stays server-side.
            </p>
          </div>
          <div className="hero-panel__actions">
            <Link href="/bills" className="button button--ghost">
              Review active bills
            </Link>
            <Link href="/review" className="button button--quiet">
              Open latest review
            </Link>
          </div>
        </div>

        <article className="insight-card">
          <p className="section-card__eyebrow">Live pulse</p>
          <p className="insight-card__value">{formatCurrency(grossTotal)}</p>
          <p className="soft-note">
            Gross invoice load captured in April 2026 across uploads, scans, and archived confirmations.
          </p>
          <div className="cluster">
            <StatusPill status={`${pendingCount} pending`} />
            <StatusPill status={`${flaggedCount} flagged`} subtle />
            <StatusPill status={source === "database" ? "Private schema live" : "Demo mode"} subtle />
          </div>
        </article>
      </section>

      <section className="metrics-grid">
        <MetricCard label="Gross cost" value={formatCurrency(grossTotal)} detail="Current month captured volume" accent="emerald" />
        <MetricCard label="Net cost" value={formatCurrency(netTotal)} detail="Excluding VAT and fees" />
        <MetricCard label="VAT total" value={formatCurrency(taxTotal)} detail="All values kept in EUR" />
      </section>

      <section className="split-grid">
        <SectionCard title="Recent activity" eyebrow="Documents">
          <div className="list">
            {recentInvoices.length > 0 ? (
              recentInvoices.map((invoice) => (
                <article key={invoice.id} className="list-row">
                  <div>
                    <p className="list-row__title">{invoice.vendorName}</p>
                    <p className="list-row__meta">
                      {invoice.invoiceNumber} • {invoice.category}
                    </p>
                  </div>
                  <div className="list-row__value">
                    <p className="list-row__title">{formatCurrency(invoice.grossAmount)}</p>
                    <StatusPill status={invoice.status} />
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-state empty-state--compact">
                <p>No invoice activity yet. Start with a fresh scan to seed the workflow.</p>
              </div>
            )}
          </div>
        </SectionCard>

        <SectionCard title="Operational insight" eyebrow="Curator note">
          <div className="page-stack">
            <p className="soft-note">
              Pending review is concentrated in utilities and professional services. The interface keeps those exceptions visible while the
              trusted persistence surface remains narrow.
            </p>
            <div className="three-up">
              <MetricCard
                label="Active bills"
                value={formatCompactNumber(activeInvoices.length)}
                detail="Ready for payment or review"
              />
              <MetricCard
                label="Archive depth"
                value={formatCompactNumber(archivedInvoices.length)}
                detail="Processed records retained"
              />
              <MetricCard
                label="Review debt"
                value={formatCompactNumber(pendingCount)}
                detail="Draft or pending items"
              />
            </div>
            <p className="soft-note">
              Protected surfaces currently enabled: {protectedSurfaces || "none"}. {source === "database"
                ? "The app is reading from the private schema through the server."
                : "Without a database connection, the app stays in local demo mode."}
            </p>
          </div>
        </SectionCard>
      </section>
    </div>
  );
}
