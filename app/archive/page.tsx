"use client";

import { useDeferredValue, useId, useState } from "react";

import { useInvoiceApp } from "@/components/invoice-app-provider";
import { MetricCard, PageHeader, SectionCard, StatusPill } from "@/components/ui";
import { formatCurrency, formatShortDate } from "@/lib/format";

function buildCsv(rows: Record<string, string>[]) {
  const [first] = rows;

  if (!first) {
    return "";
  }

  const columns = Object.keys(first);
  const header = columns.join(",");
  const body = rows
    .map((row) => columns.map((column) => `"${row[column].replace(/"/g, '""')}"`).join(","))
    .join("\n");

  return `${header}\n${body}`;
}

export default function ArchivePage() {
  const { invoices, source } = useInvoiceApp();
  const archivedInvoices = invoices.filter((invoice) => invoice.archived);
  const [statusFilter, setStatusFilter] = useState<"All" | "Verified" | "Draft" | "Flagged">("All");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const searchInputId = useId();

  const filtered = archivedInvoices.filter((invoice) => {
    const matchesStatus = statusFilter === "All" || invoice.status === statusFilter;
    const matchesSearch =
      !deferredSearch ||
      `${invoice.vendorName} ${invoice.invoiceNumber} ${invoice.category}`
        .toLowerCase()
        .includes(deferredSearch.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const exportCsv = () => {
    const csv = buildCsv(
      filtered.map((invoice) => ({
        vendor: invoice.vendorName,
        invoice_number: invoice.invoiceNumber,
        invoice_date: invoice.invoiceDate,
        category: invoice.category,
        status: invoice.status,
        amount_eur: invoice.grossAmount.toFixed(2),
      }))
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "billcurator-archive.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const totalVolume = filtered.reduce((sum, invoice) => sum + invoice.grossAmount, 0);
  const flaggedCount = filtered.filter((invoice) => invoice.flagged).length;

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Archive"
        title="Historical billing records with lightweight audit handling."
        description="Searchable archive records, status filters, and a clean CSV export surface for audit or month-end reconciliation."
        actions={
          <>
            <button type="button" className="button button--primary" onClick={exportCsv}>
              Export CSV
            </button>
            <label className="search-field" htmlFor={searchInputId}>
              <span className="visually-hidden">Search archived invoices</span>
              <input
                id={searchInputId}
                className="search-input"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search archive"
              />
            </label>
          </>
        }
      />

      <section className="metrics-grid">
        <MetricCard label="Stored records" value={String(archivedInvoices.length)} detail="Processed invoices in the archive" accent="emerald" />
        <MetricCard label="Archive volume" value={formatCurrency(totalVolume)} detail="Filtered total in EUR" />
        <MetricCard label="Flagged items" value={String(flaggedCount)} detail="Require follow-up during audit" />
      </section>

      <SectionCard title="Archived records" eyebrow="History">
        <div className="page-stack">
          <p className="soft-note">
            {source === "database"
              ? "Archive records are currently loading from the private schema."
              : "This archive view is using the local demo dataset until a database connection is enabled."}
          </p>

          <div className="pill-strip">
            {(["All", "Verified", "Draft", "Flagged"] as const).map((status) => (
              <button
                key={status}
                type="button"
                className={statusFilter === status ? "filter-chip filter-chip--active" : "filter-chip"}
                onClick={() => setStatusFilter(status)}
                aria-pressed={statusFilter === status}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="table-card">
            <div className="table">
              <div className="table__head">
                <span>Vendor / reference</span>
                <span>Invoice date</span>
                <span>Amount</span>
                <span>Status</span>
                <span>Category</span>
              </div>
              {filtered.length > 0 ? (
                filtered.map((invoice) => (
                  <article key={invoice.id} className="table__row">
                    <div>
                      <p className="table__primary">{invoice.vendorName}</p>
                      <p className="table__secondary">{invoice.invoiceNumber}</p>
                    </div>
                    <p className="table__meta">{formatShortDate(invoice.invoiceDate)}</p>
                    <p className="table__primary">{formatCurrency(invoice.grossAmount)}</p>
                    <StatusPill status={invoice.status} />
                    <p className="table__meta">{invoice.category}</p>
                  </article>
                ))
              ) : (
                <div className="empty-state empty-state--compact">
                  <p>No archived records match the current filters.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
