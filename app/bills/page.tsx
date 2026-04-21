"use client";

import { Fragment, useDeferredValue, useId, useState } from "react";
import Link from "next/link";

import { useInvoiceApp } from "@/components/invoice-app-provider";
import { getUnitGrossAmount } from "@/lib/line-items";
import { MetricCard, PageHeader, SectionCard, StatusPill } from "@/components/ui";
import { formatCurrency, formatQuantity, formatShortDate } from "@/lib/format";

export default function BillsPage() {
  const { invoices, session, source } = useInvoiceApp();
  const activeInvoices = invoices.filter((invoice) => !invoice.archived);
  const categories = ["All", ...new Set(activeInvoices.map((invoice) => invoice.category))] as const;
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<(typeof categories)[number]>("All");
  const [expandedInvoiceId, setExpandedInvoiceId] = useState<string | null>(null);
  const deferredSearch = useDeferredValue(search);
  const searchInputId = useId();

  const filtered = activeInvoices.filter((invoice) => {
    const matchesSearch =
      !deferredSearch ||
      `${invoice.vendorName} ${invoice.invoiceNumber} ${invoice.category} ${invoice.lineItems
        .map((item) => item.description)
        .join(" ")}`
        .toLowerCase()
        .includes(deferredSearch.toLowerCase());

    const matchesCategory = activeCategory === "All" || invoice.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const unpaidTotal = filtered
    .filter((invoice) => invoice.status !== "Verified")
    .reduce((sum, invoice) => sum + invoice.grossAmount, 0);
  const dueSoon = filtered.filter((invoice) => invoice.dueDate && invoice.dueDate <= "2026-04-25").length;
  const budgetUtilization = activeInvoices.reduce((sum, invoice) => sum + invoice.grossAmount, 0) / 11000;

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Bills"
        title="Operational records before they move into the archive."
        description="Search, filter, and inspect the active working set before records move into the archive or the payment run."
        actions={
          <>
            <Link href="/scan" className="button button--primary">
              Start capture
            </Link>
            <Link href="/archive" className="button button--ghost">
              Archive view
            </Link>
          </>
        }
      />

      <section className="metrics-grid">
        <MetricCard label="Unpaid volume" value={formatCurrency(unpaidTotal)} detail="Draft and pending records" accent="emerald" />
        <MetricCard label="Due soon" value={String(dueSoon)} detail="Invoices due within 6 days" />
        <MetricCard
          label="Budget use"
          value={`${Math.min(100, Math.round(budgetUtilization * 100))}%`}
          detail="Against a working EUR 11k envelope"
        />
      </section>

      <SectionCard
        title="Active records"
        eyebrow="Working set"
        action={
          <label className="search-field" htmlFor={searchInputId}>
            <span className="visually-hidden">Search active invoices</span>
            <input
              id={searchInputId}
              className="search-input"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search vendor, category, or invoice #"
            />
          </label>
        }
      >
        <div className="page-stack">
          <p className="soft-note">
            {source === "database"
              ? "Records are loading from the private schema through the server-only Postgres connection."
              : session.protection.database
                ? "The secure database is protected. Sign in to swap this demo surface for live records."
                : "No database is configured, so this screen is operating on the local demo dataset."}
          </p>

          <div className="pill-strip">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={activeCategory === category ? "filter-chip filter-chip--active" : "filter-chip"}
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="table-card">
            <div className="table">
              <div className="table__head">
                <span>Document / merchant</span>
                <span>Invoice date</span>
                <span>Amount</span>
                <span>Status</span>
                <span>Action</span>
              </div>
              {filtered.length > 0 ? (
                filtered.map((invoice) => {
                  const expanded = expandedInvoiceId === invoice.id;

                  return (
                    <Fragment key={invoice.id}>
                      <article className="table__row">
                        <div>
                          <p className="table__primary">{invoice.vendorName}</p>
                          <p className="table__secondary">
                            {invoice.invoiceNumber} • {invoice.category}
                          </p>
                        </div>
                        <p className="table__meta">{formatShortDate(invoice.invoiceDate)}</p>
                        <p className="table__primary">{formatCurrency(invoice.grossAmount)}</p>
                        <StatusPill status={invoice.status} />
                        <div className="table__actions">
                          <button
                            type="button"
                            className="button button--quiet"
                            onClick={() => setExpandedInvoiceId(expanded ? null : invoice.id)}
                            aria-expanded={expanded}
                          >
                            {expanded ? "Hide details" : "Details"}
                          </button>
                          <Link href={invoice.status === "Verified" ? "/archive" : "/review"} className="button button--quiet">
                            {invoice.status === "Verified" ? "Open archive" : "Review"}
                          </Link>
                        </div>
                      </article>
                      {expanded ? (
                        <div className="table__details">
                          <div className="bill-breakdown">
                            <div className="bill-breakdown__head">
                              <span>Item breakdown</span>
                              <span>{formatCurrency(invoice.taxAmount)} VAT total</span>
                            </div>
                            {invoice.lineItems.map((item) => (
                              <div key={item.id} className="bill-breakdown__row">
                                <div>
                                  <p className="bill-breakdown__title">{item.description}</p>
                                  <p className="bill-breakdown__meta">
                                    {formatQuantity(item.quantity)} × {formatCurrency(item.unitNetAmount)} net each
                                  </p>
                                </div>
                                <div className="bill-breakdown__values">
                                  <p className="bill-breakdown__value">Net {formatCurrency(item.netAmount)}</p>
                                  <p className="bill-breakdown__meta">
                                    VAT {item.taxRate.toFixed(2)}% • Gross {formatCurrency(item.grossAmount)}
                                  </p>
                                  <p className="bill-breakdown__meta">
                                    Gross per unit {formatCurrency(getUnitGrossAmount(item))}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </Fragment>
                  );
                })
              ) : (
                <div className="empty-state empty-state--compact">
                  <p>No active bills match the current filters.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
