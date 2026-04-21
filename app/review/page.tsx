"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import { useInvoiceApp } from "@/components/invoice-app-provider";
import { buildLineItem, calculateInvoiceTotals, getUnitGrossAmount, normalizeDraftExtraction } from "@/lib/line-items";
import { PageHeader, SectionCard, StatusPill } from "@/components/ui";
import { formatCurrency, formatQuantity } from "@/lib/format";
import { sampleDraftExtraction } from "@/lib/mock-data";
import { DraftExtraction, InvoiceCategory } from "@/lib/types";

const categories: InvoiceCategory[] = [
  "Software",
  "Utilities",
  "Rent",
  "Travel",
  "Office Supplies",
  "Professional Services",
  "Shipping",
  "Uncategorized",
];

function recalculateTotals(draft: DraftExtraction): DraftExtraction {
  const { totalNet, totalGross, totalTax } = calculateInvoiceTotals(draft.lineItems);

  return {
    ...draft,
    totalNet,
    totalGross,
    totalTax,
  };
}

export default function ReviewPage() {
  const { draft, session, setDraft, saveDraftAsInvoice } = useInvoiceApp();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [saveError, setSaveError] = useState<string | null>(null);
  const [workingDraft, setWorkingDraft] = useState<DraftExtraction>(
    normalizeDraftExtraction(draft || sampleDraftExtraction)
  );
  const databaseLocked = session.protection.database && (!session.configured || !session.authenticated);

  useEffect(() => {
    if (draft) {
      setWorkingDraft(normalizeDraftExtraction(draft));
    }
  }, [draft]);

  const updateField = (field: keyof DraftExtraction, value: string) => {
    setWorkingDraft((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const updateLineItem = (index: number, field: "description" | "quantity" | "unitNetAmount" | "taxRate", value: string) => {
    setWorkingDraft((current) => {
      const nextItems = current.lineItems.map((item, itemIndex) => {
        if (itemIndex !== index) {
          return item;
        }

        if (field === "description") {
          return { ...item, description: value };
        }

        return buildLineItem({
          ...item,
          [field]: value,
          grossAmount: undefined,
        });
      });

      return recalculateTotals({
        ...current,
        lineItems: nextItems,
      });
    });
  };

  const addManualLineItem = () => {
    setWorkingDraft((current) =>
      recalculateTotals({
        ...current,
        lineItems: [
          ...current.lineItems,
          {
            id: crypto.randomUUID(),
            description: "Manual entry",
            quantity: 1,
            unitNetAmount: 0,
            netAmount: 0,
            taxRate: 21,
            grossAmount: 0,
          },
        ],
      })
    );
  };

  const handleSave = (mode: "draft" | "archive") => {
    setSaveError(null);
    startTransition(() => {
      void saveDraftAsInvoice(workingDraft, mode)
        .then(() => {
          setDraft(null);
          router.push(mode === "archive" ? "/archive" : "/bills");
        })
        .catch((issue) => {
          setSaveError(issue instanceof Error ? issue.message : "The invoice could not be saved.");
        });
    });
  };

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Extraction review"
        title="Validate extraction before it enters the ledger."
        description="Review the document, correct structured fields, confirm each line item, and decide whether the record stays active or moves straight into the archive."
        actions={
          <>
            <Link href="/scan" className="button button--ghost">
              Back to scan
            </Link>
            {isPending ? <StatusPill status="Saving" /> : <StatusPill status={`${workingDraft.confidence}% confidence`} />}
          </>
        }
      />

      {databaseLocked ? (
        <section className="notice-card">
          <div>
            <p className="section-card__eyebrow">Protected persistence</p>
            <h2 className="section-card__title">Saving to the private database is locked.</h2>
          </div>
          <p className="soft-note">
            This environment is configured to store invoices in the private schema. Sign in before saving draft or archived records.
          </p>
          <div className="cluster">
            <Link href="/login" className="button button--primary">
              Unlock workspace
            </Link>
            <Link href="/privacy" className="button button--ghost">
              Review data handling
            </Link>
          </div>
        </section>
      ) : null}

      <div className="review-grid">
        <SectionCard title="Document preview" eyebrow="Reference">
          <div className="preview-panel">
            <div className="preview-frame">
              {workingDraft.previewDataUrl ? (
                <img src={workingDraft.previewDataUrl} alt="Uploaded bill preview" loading="lazy" decoding="async" />
              ) : (
                <div className="page-stack">
                  <p className="soft-note">{workingDraft.fileName}</p>
                  <p className="soft-note">No visual preview is available for this document type. Review the extracted fields and totals on the right.</p>
                </div>
              )}
            </div>

            <ul className="issue-list">
              {workingDraft.issues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          </div>
        </SectionCard>

        <SectionCard
          title="Verify bill data"
          eyebrow="Step 02/03"
          action={
            <button type="button" className="button button--ghost" onClick={addManualLineItem}>
              Add line item
            </button>
          }
        >
          <div className="review-panel">
            <div className="field-grid">
              <div className="field">
                <label htmlFor="vendorName">Vendor name</label>
                <input id="vendorName" value={workingDraft.vendorName} onChange={(event) => updateField("vendorName", event.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="invoiceNumber">Invoice number</label>
                <input id="invoiceNumber" value={workingDraft.invoiceNumber} onChange={(event) => updateField("invoiceNumber", event.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="invoiceDate">Invoice date</label>
                <input id="invoiceDate" type="date" value={workingDraft.invoiceDate} onChange={(event) => updateField("invoiceDate", event.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="dueDate">Due date</label>
                <input id="dueDate" type="date" value={workingDraft.dueDate || ""} onChange={(event) => updateField("dueDate", event.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="category">Category</label>
                <select
                  id="category"
                  value={workingDraft.category}
                  onChange={(event) => setWorkingDraft((current) => ({ ...current, category: event.target.value as InvoiceCategory }))}
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="currency">Currency</label>
                <input id="currency" value="EUR" readOnly />
              </div>
              <div className="field field--full">
                <label htmlFor="notes">Notes</label>
                <textarea
                  id="notes"
                  rows={3}
                  value={workingDraft.notes || ""}
                  onChange={(event) => updateField("notes", event.target.value)}
                />
              </div>
            </div>

            <div className="line-items">
              {workingDraft.lineItems.map((item, index) => (
                <div key={item.id} className="line-item">
                  <div className="field">
                    <label htmlFor={`line-item-description-${item.id}`}>Description</label>
                    <input
                      id={`line-item-description-${item.id}`}
                      value={item.description}
                      onChange={(event) => updateLineItem(index, "description", event.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={`line-item-quantity-${item.id}`}>Quantity</label>
                    <input
                      id={`line-item-quantity-${item.id}`}
                      type="number"
                      step="0.001"
                      min="0"
                      value={item.quantity}
                      onChange={(event) => updateLineItem(index, "quantity", event.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={`line-item-unit-net-${item.id}`}>Unit net</label>
                    <input
                      id={`line-item-unit-net-${item.id}`}
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.unitNetAmount}
                      onChange={(event) => updateLineItem(index, "unitNetAmount", event.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={`line-item-tax-${item.id}`}>VAT %</label>
                    <input
                      id={`line-item-tax-${item.id}`}
                      type="number"
                      step="0.01"
                      value={item.taxRate}
                      onChange={(event) => updateLineItem(index, "taxRate", event.target.value)}
                    />
                  </div>
                  <div className="line-item__summary">
                    <p className="line-item__summary-title">
                      {formatQuantity(item.quantity)} × {formatCurrency(item.unitNetAmount)} net
                    </p>
                    <p className="line-item__summary-copy">
                      Line net {formatCurrency(item.netAmount)} • Unit gross {formatCurrency(getUnitGrossAmount(item))}
                    </p>
                    <p className="line-item__summary-copy">
                      Line gross {formatCurrency(item.grossAmount)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {saveError ? (
              <p className="soft-note soft-note--danger" role="status" aria-live="polite">
                {saveError}
              </p>
            ) : null}

            <div className="review-totals">
              <div className="review-totals__row">
                <span>Total net</span>
                <strong>{formatCurrency(workingDraft.totalNet)}</strong>
              </div>
              <div className="review-totals__row">
                <span>Total VAT</span>
                <strong>{formatCurrency(workingDraft.totalTax)}</strong>
              </div>
              <div className="review-totals__row">
                <span>Total gross</span>
                <strong>{formatCurrency(workingDraft.totalGross)}</strong>
              </div>
            </div>

            <div className="cluster">
              <button
                type="button"
                className="button button--ghost"
                onClick={() => handleSave("draft")}
                disabled={isPending || databaseLocked}
              >
                Save as draft
              </button>
              <button
                type="button"
                className="button button--primary"
                onClick={() => handleSave("archive")}
                disabled={isPending || databaseLocked}
              >
                Confirm & archive
              </button>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
