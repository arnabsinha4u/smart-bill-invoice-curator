import { normalizeDateOnly, normalizeIsoDateTime } from "@/lib/dates";
import { DraftExtraction, InvoiceLineItem, InvoiceRecord } from "@/lib/types";

function round(value: number, digits = 2) {
  return Number(value.toFixed(digits));
}

function toNumber(value: number | string | undefined) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  const parsed = Number(String(value || "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

interface VatSectionLike {
  rate?: number | string;
  netAmount?: number | string;
  taxAmount?: number | string;
  grossAmount?: number | string;
}

export function normalizeQuantity(value: number | string | undefined) {
  const parsed = toNumber(value);
  if (parsed <= 0) {
    return 1;
  }

  return round(parsed, 3);
}

export function buildLineItem(values: {
  id?: string;
  description?: string;
  quantity?: number | string;
  unitNetAmount?: number | string;
  netAmount?: number | string;
  taxRate?: number | string;
  grossAmount?: number | string;
}): InvoiceLineItem {
  const quantity = normalizeQuantity(values.quantity);
  const taxRate = round(toNumber(values.taxRate), 2);
  const explicitNet = toNumber(values.netAmount);
  const explicitUnitNet = toNumber(values.unitNetAmount);
  const explicitGross = toNumber(values.grossAmount);

  const unitNetAmount = round(
    explicitUnitNet > 0
      ? explicitUnitNet
      : explicitNet > 0
        ? explicitNet / quantity
        : explicitGross > 0
          ? explicitGross / quantity / (1 + taxRate / 100)
          : 0
  );

  const netAmount = round(explicitNet > 0 ? explicitNet : unitNetAmount * quantity);
  const grossAmount = round(explicitGross > 0 ? explicitGross : netAmount * (1 + taxRate / 100));

  return {
    id: values.id || crypto.randomUUID(),
    description: values.description?.trim() || "Manual line item",
    quantity,
    unitNetAmount,
    netAmount,
    taxRate,
    grossAmount,
  };
}

export function calculateInvoiceTotals(lineItems: InvoiceLineItem[]) {
  const totalNet = round(lineItems.reduce((sum, item) => sum + item.netAmount, 0));
  const totalGross = round(lineItems.reduce((sum, item) => sum + item.grossAmount, 0));
  const totalTax = round(totalGross - totalNet);

  return {
    totalNet,
    totalGross,
    totalTax,
  };
}

export function getUnitGrossAmount(lineItem: InvoiceLineItem) {
  return round(lineItem.grossAmount / (lineItem.quantity || 1));
}

function summarizeVatSections(vatSections: VatSectionLike[] | undefined) {
  if (!vatSections?.length) {
    return null;
  }

  return vatSections.reduce(
    (summary, section) => {
      const rate = round(toNumber(section.rate), 2);
      const netAmount = round(toNumber(section.netAmount));
      const taxAmount = round(toNumber(section.taxAmount));
      const grossAmount = round(
        toNumber(section.grossAmount) || (netAmount > 0 || taxAmount > 0 ? netAmount + taxAmount : 0)
      );

      return {
        totalNet: round(summary.totalNet + netAmount),
        totalTax: round(summary.totalTax + taxAmount),
        totalGross: round(summary.totalGross + grossAmount),
        rates: rate > 0 ? [...summary.rates, rate] : summary.rates,
      };
    },
    {
      totalNet: 0,
      totalTax: 0,
      totalGross: 0,
      rates: [] as number[],
    }
  );
}

export function correlateLineItemTaxes(
  lineItems: InvoiceLineItem[],
  options: {
    invoiceNetAmount?: number | string;
    invoiceTaxAmount?: number | string;
    invoiceGrossAmount?: number | string;
    vatSections?: VatSectionLike[];
  }
) {
  const normalizedItems = lineItems.map((item) => buildLineItem(item));
  const sectionSummary = summarizeVatSections(options.vatSections);
  const computedTotals = calculateInvoiceTotals(normalizedItems);
  const invoiceNetAmount = round(toNumber(options.invoiceNetAmount) || sectionSummary?.totalNet || computedTotals.totalNet);
  const invoiceTaxAmount = round(
    toNumber(options.invoiceTaxAmount) ||
      sectionSummary?.totalTax ||
      (toNumber(options.invoiceGrossAmount) > 0 && invoiceNetAmount > 0
        ? toNumber(options.invoiceGrossAmount) - invoiceNetAmount
        : computedTotals.totalTax)
  );

  const directRates = sectionSummary?.rates.filter((rate) => rate > 0) || [];
  const unknownIndices = normalizedItems
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.taxRate <= 0.001)
    .map(({ index }) => index);

  if (!unknownIndices.length) {
    return {
      lineItems: normalizedItems,
      vatStrategy: null as string | null,
    };
  }

  if (directRates.length === 1) {
    const vatRate = directRates[0];

    return {
      lineItems: normalizedItems.map((item, index) =>
        unknownIndices.includes(index) ? buildLineItem({ ...item, taxRate: vatRate, grossAmount: undefined }) : item
      ),
      vatStrategy: "single-vat-section",
    };
  }

  const knownTax = round(
    normalizedItems
      .filter((item) => item.taxRate > 0.001)
      .reduce((sum, item) => sum + (item.grossAmount - item.netAmount), 0)
  );
  const remainingTax = round(invoiceTaxAmount - knownTax);
  const unknownNet = round(
    normalizedItems
      .filter((_, index) => unknownIndices.includes(index))
      .reduce((sum, item) => sum + item.netAmount, 0)
  );

  if (remainingTax > 0 && unknownNet > 0) {
    let allocatedTax = 0;

    return {
      lineItems: normalizedItems.map((item, index) => {
        if (!unknownIndices.includes(index)) {
          return item;
        }

        const isLastUnknown = index === unknownIndices[unknownIndices.length - 1];
        const itemTax = isLastUnknown
          ? round(remainingTax - allocatedTax)
          : round((item.netAmount / unknownNet) * remainingTax);

        allocatedTax = round(allocatedTax + itemTax);

        return buildLineItem({
          ...item,
          taxRate: item.netAmount > 0 ? round((itemTax / item.netAmount) * 100, 2) : 0,
          grossAmount: round(item.netAmount + itemTax),
        });
      }),
      vatStrategy: sectionSummary?.rates.length ? "allocated-from-vat-summary" : "allocated-from-invoice-total-vat",
    };
  }

  const effectiveRate = invoiceNetAmount > 0 && invoiceTaxAmount > 0 ? round((invoiceTaxAmount / invoiceNetAmount) * 100, 2) : 0;

  if (effectiveRate > 0) {
    return {
      lineItems: normalizedItems.map((item, index) =>
        unknownIndices.includes(index) ? buildLineItem({ ...item, taxRate: effectiveRate, grossAmount: undefined }) : item
      ),
      vatStrategy: "effective-vat-rate",
    };
  }

  return {
    lineItems: normalizedItems,
    vatStrategy: null as string | null,
  };
}

export function normalizeLineItems(
  lineItems: Array<
    Partial<InvoiceLineItem> & {
      quantity?: number | string;
      unitNetAmount?: number | string;
      netAmount?: number | string;
      taxRate?: number | string;
      grossAmount?: number | string;
    }
  >
) {
  return lineItems.map((item) =>
    buildLineItem({
      id: item.id,
      description: item.description,
      quantity: item.quantity,
      unitNetAmount: item.unitNetAmount,
      netAmount: item.netAmount,
      taxRate: item.taxRate,
      grossAmount: item.grossAmount,
    })
  );
}

export function normalizeInvoiceRecord(invoice: InvoiceRecord): InvoiceRecord {
  const lineItems = normalizeLineItems(invoice.lineItems || []);
  const invoiceDate = normalizeDateOnly(invoice.invoiceDate) || normalizeDateOnly(invoice.createdAt) || "";
  const dueDate = normalizeDateOnly(invoice.dueDate);
  const createdAt = normalizeIsoDateTime(invoice.createdAt) || (invoiceDate ? `${invoiceDate}T00:00:00.000Z` : "1970-01-01T00:00:00.000Z");
  const updatedAt = normalizeIsoDateTime(invoice.updatedAt) || createdAt;

  return {
    ...invoice,
    invoiceDate,
    dueDate,
    createdAt,
    updatedAt,
    lineItems,
  };
}

export function normalizeDraftExtraction(draft: DraftExtraction): DraftExtraction {
  const lineItems = normalizeLineItems(draft.lineItems || []);
  const totals = calculateInvoiceTotals(lineItems);
  const invoiceDate = normalizeDateOnly(draft.invoiceDate) || "";
  const dueDate = normalizeDateOnly(draft.dueDate);

  return {
    ...draft,
    invoiceDate,
    dueDate,
    lineItems,
    ...totals,
  };
}
