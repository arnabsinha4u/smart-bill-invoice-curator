import { sampleDraftExtraction } from "@/lib/mock-data";
import { buildLineItem, calculateInvoiceTotals } from "@/lib/line-items";
import { DraftExtraction, InvoiceCategory, InvoiceLineItem } from "@/lib/types";

const fallbackCategories: InvoiceCategory[] = [
  "Software",
  "Utilities",
  "Rent",
  "Travel",
  "Office Supplies",
  "Professional Services",
  "Shipping",
];

function buildLineItems(seed: number): InvoiceLineItem[] {
  const base = 120 + seed * 15;
  const taxRate = seed % 2 === 0 ? 21 : 9;

  return [
    buildLineItem({
      id: crypto.randomUUID(),
      description: "Primary service line",
      quantity: seed % 3 === 0 ? 2 : 1,
      unitNetAmount: Number((base / (seed % 3 === 0 ? 2 : 1)).toFixed(2)),
      taxRate,
    }),
    buildLineItem({
      id: crypto.randomUUID(),
      description: "Processing or handling fee",
      quantity: 1,
      unitNetAmount: Number((base * 0.18).toFixed(2)),
      taxRate,
    }),
  ];
}

export function buildDemoExtraction(fileName?: string, mimeType?: string): DraftExtraction {
  const normalizedName = fileName?.replace(/\.[^.]+$/, "") || "invoice-upload";
  const seed = normalizedName.length % fallbackCategories.length;
  const category = fallbackCategories[seed];
  const lineItems = buildLineItems(seed);
  const { totalNet, totalGross, totalTax } = calculateInvoiceTotals(lineItems);

  return {
    ...sampleDraftExtraction,
    id: crypto.randomUUID(),
    fileName: fileName || sampleDraftExtraction.fileName,
    mimeType: mimeType || sampleDraftExtraction.mimeType,
    vendorName: normalizedName
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (match) => match.toUpperCase()),
    invoiceNumber: `AUTO-${new Date().getFullYear()}-${String(seed + 101).padStart(3, "0")}`,
    category,
    lineItems,
    totalNet,
    totalGross,
    totalTax,
    confidence: 84 + seed,
    matched: seed % 2 === 0,
    notes: "Demo extraction used because no Groq key is configured yet.",
    issues: [
      "Review supplier name before archiving.",
      "Confirm VAT rate if the original document was a scanned PDF.",
    ],
  };
}
