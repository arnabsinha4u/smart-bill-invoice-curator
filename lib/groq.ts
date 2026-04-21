import "server-only";

import pdfParse from "pdf-parse";

import { buildDemoExtraction } from "@/lib/demo-extraction";
import { buildLineItem, calculateInvoiceTotals, correlateLineItemTaxes } from "@/lib/line-items";
import { DraftExtraction, InvoiceCategory, InvoiceLineItem } from "@/lib/types";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const defaultVisionModel = process.env.GROQ_VISION_MODEL || "meta-llama/llama-4-scout-17b-16e-instruct";
const defaultTextModel = process.env.GROQ_TEXT_MODEL || "openai/gpt-oss-20b";

type RawInvoiceShape = {
  vendorName?: string;
  invoiceNumber?: string;
  invoiceDate?: string;
  dueDate?: string;
  category?: string;
  netAmount?: number | string;
  taxAmount?: number | string;
  grossAmount?: number | string;
  notes?: string;
  matched?: boolean;
  vatSections?: Array<{
    rate?: number | string;
    netAmount?: number | string;
    taxAmount?: number | string;
    grossAmount?: number | string;
  }>;
  lineItems?: Array<{
    description?: string;
    quantity?: number | string;
    unitNetAmount?: number | string;
    unitPrice?: number | string;
    netAmount?: number | string;
    taxRate?: number | string;
    grossAmount?: number | string;
  }>;
};

function cleanJsonPayload(content: string) {
  const withoutFence = content.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  const start = withoutFence.indexOf("{");
  const end = withoutFence.lastIndexOf("}");

  if (start === -1 || end === -1) {
    throw new Error("Model response did not include a JSON object.");
  }

  return withoutFence.slice(start, end + 1);
}

function normalizeCategory(value?: string): InvoiceCategory {
  const category = value?.toLowerCase().trim();

  if (!category) {
    return "Uncategorized";
  }

  if (category.includes("software") || category.includes("subscription")) {
    return "Software";
  }

  if (category.includes("utility") || category.includes("energy") || category.includes("electric")) {
    return "Utilities";
  }

  if (category.includes("rent") || category.includes("lease")) {
    return "Rent";
  }

  if (category.includes("travel") || category.includes("flight") || category.includes("hotel")) {
    return "Travel";
  }

  if (category.includes("office") || category.includes("supply") || category.includes("stationery")) {
    return "Office Supplies";
  }

  if (category.includes("service") || category.includes("consult")) {
    return "Professional Services";
  }

  if (category.includes("shipping") || category.includes("delivery") || category.includes("logistic")) {
    return "Shipping";
  }

  return "Uncategorized";
}

function toNumber(value: number | string | undefined) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? Number(value.toFixed(2)) : 0;
  }

  const parsed = Number(String(value || "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(parsed) ? Number(parsed.toFixed(2)) : 0;
}

function normalizeLineItems(raw: RawInvoiceShape["lineItems"]): InvoiceLineItem[] {
  if (!raw?.length) {
    return [];
  }

  return raw
    .map((item) => {
      return buildLineItem({
        id: crypto.randomUUID(),
        description: item.description?.trim() || "Manual line item",
        quantity: item.quantity,
        unitNetAmount: item.unitNetAmount ?? item.unitPrice,
        netAmount: item.netAmount,
        taxRate: item.taxRate,
        grossAmount: item.grossAmount,
      });
    })
    .filter((item) => item.netAmount > 0 || item.grossAmount > 0);
}

function finalizeDraft(
  raw: RawInvoiceShape,
  fileName: string,
  mimeType: string,
  source: DraftExtraction["source"],
  previewDataUrl?: string
): DraftExtraction {
  const normalizedLineItems = normalizeLineItems(raw.lineItems);
  const correlated = correlateLineItemTaxes(normalizedLineItems, {
    invoiceNetAmount: raw.netAmount,
    invoiceTaxAmount: raw.taxAmount,
    invoiceGrossAmount: raw.grossAmount,
    vatSections: raw.vatSections,
  });
  const lineItems = correlated.lineItems;
  const computedTotals = calculateInvoiceTotals(lineItems);
  const totalNet = toNumber(raw.netAmount) || computedTotals.totalNet;
  const totalTax =
    toNumber(raw.taxAmount) ||
    (toNumber(raw.grossAmount) > 0 && totalNet > 0 ? Number((toNumber(raw.grossAmount) - totalNet).toFixed(2)) : computedTotals.totalTax);
  const totalGross = toNumber(raw.grossAmount) || Number((totalNet + totalTax).toFixed(2));
  const issues = [
    "All values normalized to EUR as requested.",
    "Review extracted fields before saving to the ledger.",
  ];

  if (correlated.vatStrategy) {
    issues.push(
      correlated.vatStrategy === "single-vat-section"
        ? "VAT was correlated from the invoice's explicit VAT section."
        : correlated.vatStrategy === "allocated-from-vat-summary"
          ? "Line-item VAT was allocated from the invoice VAT summary."
          : correlated.vatStrategy === "allocated-from-invoice-total-vat"
            ? "Line-item VAT was allocated from the final invoice VAT total."
            : "VAT used an effective invoice-level rate because line-level VAT was missing."
    );
  }

  return {
    id: crypto.randomUUID(),
    fileName,
    mimeType,
    previewDataUrl,
    source,
    confidence: lineItems.length ? 94 : 82,
    vendorName: raw.vendorName?.trim() || "Unknown supplier",
    invoiceNumber: raw.invoiceNumber?.trim() || `AUTO-${Date.now()}`,
    invoiceDate: raw.invoiceDate?.trim() || new Date().toISOString().slice(0, 10),
    dueDate: raw.dueDate?.trim() || undefined,
    category: normalizeCategory(raw.category),
    currency: "EUR",
    notes: raw.notes?.trim(),
    issues,
    lineItems: lineItems.length ? lineItems : buildDemoExtraction(fileName, mimeType).lineItems,
    totalNet: totalNet || buildDemoExtraction(fileName, mimeType).totalNet,
    totalTax: totalTax || buildDemoExtraction(fileName, mimeType).totalTax,
    totalGross: totalGross || buildDemoExtraction(fileName, mimeType).totalGross,
    matched: raw.matched ?? true,
  };
}

async function groqChatCompletion(body: Record<string, unknown>) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    return null;
  }

  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Groq request failed with status ${response.status}.`);
  }

  const payload = await response.json();
  return payload.choices?.[0]?.message?.content as string | undefined;
}

export async function extractInvoiceDraft({
  fileName,
  mimeType,
  dataUrl,
}: {
  fileName: string;
  mimeType: string;
  dataUrl: string;
}) {
  if (!process.env.GROQ_API_KEY) {
    return buildDemoExtraction(fileName, mimeType);
  }

  try {
    if (mimeType === "application/pdf") {
      const [, base64] = dataUrl.split(",");
      const pdfText = (await pdfParse(Buffer.from(base64, "base64"))).text.trim();

      if (!pdfText) {
        const draft = buildDemoExtraction(fileName, mimeType);
        return {
          ...draft,
          issues: [...draft.issues, "PDF text was empty, so the demo extractor was used."],
        };
      }

      const content = await groqChatCompletion({
        model: defaultTextModel,
        temperature: 0.2,
        max_completion_tokens: 900,
        messages: [
          {
            role: "system",
            content:
              "Extract structured invoice data from text. Return JSON only with keys vendorName, invoiceNumber, invoiceDate, dueDate, category, netAmount, taxAmount, grossAmount, notes, matched, vatSections, lineItems. vatSections should contain rate, netAmount, taxAmount, grossAmount when the invoice has a VAT/tax summary block. lineItems must contain description, quantity, unitNetAmount, netAmount, taxRate, grossAmount. If the invoice shows a count and a per-item price, preserve both and compute the line totals. If VAT is only shown in a summary block, still return the final VAT totals and correlate VAT back to the line items when inferable. Normalize all monetary values to EUR. Do not include markdown.",
          },
          {
            role: "user",
            content: `File name: ${fileName}\nInvoice text:\n${pdfText}`,
          },
        ],
      });

      if (!content) {
        return buildDemoExtraction(fileName, mimeType);
      }

      return finalizeDraft(
        JSON.parse(cleanJsonPayload(content)) as RawInvoiceShape,
        fileName,
        mimeType,
        "groq-text"
      );
    }

    const content = await groqChatCompletion({
      model: defaultVisionModel,
      temperature: 0.2,
      max_completion_tokens: 900,
      messages: [
        {
          role: "system",
          content:
            "You extract invoice data from a single uploaded bill image. Return JSON only with keys vendorName, invoiceNumber, invoiceDate, dueDate, category, netAmount, taxAmount, grossAmount, notes, matched, vatSections, lineItems. vatSections should contain rate, netAmount, taxAmount, grossAmount when the bill has a VAT/tax summary block. lineItems must contain description, quantity, unitNetAmount, netAmount, taxRate, grossAmount. If the bill shows a count and a per-item price, preserve both and compute the line totals. If VAT is only shown in a summary block, still return the final VAT totals and correlate VAT back to the line items when inferable. Normalize all monetary values to EUR when possible. Do not include markdown.",
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Extract the invoice details from this bill image. File name: ${fileName}.`,
            },
            {
              type: "image_url",
              image_url: {
                url: dataUrl,
              },
            },
          ],
        },
      ],
    });

    if (!content) {
      return buildDemoExtraction(fileName, mimeType);
    }

    return finalizeDraft(
      JSON.parse(cleanJsonPayload(content)) as RawInvoiceShape,
      fileName,
      mimeType,
      "groq-vision",
      dataUrl
    );
  } catch {
    const draft = buildDemoExtraction(fileName, mimeType);
    return {
      ...draft,
      previewDataUrl: mimeType.startsWith("image/") ? dataUrl : undefined,
      issues: [...draft.issues, "Live extraction failed, so a safe demo draft was generated."],
    };
  }
}
