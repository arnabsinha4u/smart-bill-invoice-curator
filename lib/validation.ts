import { HttpError } from "@/lib/http";
import { InvoiceApiPayload, InvoiceCategory, InvoiceRecord, InvoiceStatus } from "@/lib/types";

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "application/pdf"]);
const ALLOWED_CATEGORIES = new Set<InvoiceCategory>([
  "Software",
  "Utilities",
  "Rent",
  "Travel",
  "Office Supplies",
  "Professional Services",
  "Shipping",
  "Uncategorized",
]);
const ALLOWED_STATUSES = new Set<InvoiceStatus>(["Verified", "Pending Review", "Draft", "Flagged"]);
const ALLOWED_SOURCE_TYPES = new Set<InvoiceRecord["sourceType"]>(["scan", "upload"]);
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function assertString(value: unknown, field: string, maxLength: number, minLength = 1) {
  if (typeof value !== "string") {
    throw new HttpError(400, `${field} must be a string.`, "invalid_payload");
  }

  const normalized = value.trim();

  if (normalized.length < minLength || normalized.length > maxLength) {
    throw new HttpError(400, `${field} has an invalid length.`, "invalid_payload");
  }

  return normalized;
}

function assertOptionalString(value: unknown, field: string, maxLength: number) {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  return assertString(value, field, maxLength, 1);
}

function assertNumber(value: unknown, field: string, min: number, max: number) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) {
    throw new HttpError(400, `${field} must be between ${min} and ${max}.`, "invalid_payload");
  }

  return value;
}

function assertDate(value: unknown, field: string, required = true) {
  if (value === undefined || value === null || value === "") {
    if (required) {
      throw new HttpError(400, `${field} is required.`, "invalid_payload");
    }

    return undefined;
  }

  const normalized = assertString(value, field, 10, 10);

  if (!DATE_PATTERN.test(normalized) || Number.isNaN(Date.parse(`${normalized}T00:00:00.000Z`))) {
    throw new HttpError(400, `${field} must use YYYY-MM-DD.`, "invalid_payload");
  }

  return normalized;
}

function assertIsoDateTime(value: unknown, field: string) {
  const normalized = assertString(value, field, 64, 10);

  if (Number.isNaN(Date.parse(normalized))) {
    throw new HttpError(400, `${field} must be an ISO timestamp.`, "invalid_payload");
  }

  return normalized;
}

export function validateExtractPayload(body: {
  fileName?: string;
  mimeType?: string;
  dataUrl?: string;
}) {
  const fileName = assertString(body.fileName, "fileName", 140);
  const mimeType = assertString(body.mimeType, "mimeType", 80);
  const dataUrl = assertString(body.dataUrl, "dataUrl", 12_000_000);

  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    throw new HttpError(400, "mimeType is not supported.", "invalid_payload");
  }

  if (!dataUrl.startsWith(`data:${mimeType};base64,`)) {
    throw new HttpError(400, "dataUrl must match the declared mimeType.", "invalid_payload");
  }

  return {
    fileName,
    mimeType,
    dataUrl,
  };
}

export function validateInvoicePayload(body: InvoiceApiPayload) {
  if (!body || typeof body !== "object" || !body.invoice) {
    throw new HttpError(400, "Invoice payload is required.", "invalid_payload");
  }

  const { invoice } = body;

  const category = assertString(invoice.category, "invoice.category", 64) as InvoiceCategory;
  const status = assertString(invoice.status, "invoice.status", 64) as InvoiceStatus;
  const sourceType = assertString(invoice.sourceType, "invoice.sourceType", 32) as InvoiceRecord["sourceType"];

  if (!ALLOWED_CATEGORIES.has(category)) {
    throw new HttpError(400, "invoice.category is invalid.", "invalid_payload");
  }

  if (!ALLOWED_STATUSES.has(status)) {
    throw new HttpError(400, "invoice.status is invalid.", "invalid_payload");
  }

  if (!ALLOWED_SOURCE_TYPES.has(sourceType)) {
    throw new HttpError(400, "invoice.sourceType is invalid.", "invalid_payload");
  }

  if (!Array.isArray(invoice.lineItems) || invoice.lineItems.length === 0 || invoice.lineItems.length > 200) {
    throw new HttpError(400, "invoice.lineItems must contain between 1 and 200 items.", "invalid_payload");
  }

  const lineItems = invoice.lineItems.map((item, index) => ({
    id: assertOptionalString(item.id, `invoice.lineItems[${index}].id`, 64) || crypto.randomUUID(),
    description: assertString(item.description, `invoice.lineItems[${index}].description`, 240),
    quantity: assertNumber(item.quantity, `invoice.lineItems[${index}].quantity`, 0.001, 1000000),
    unitNetAmount: assertNumber(item.unitNetAmount, `invoice.lineItems[${index}].unitNetAmount`, 0, 100000000),
    netAmount: assertNumber(item.netAmount, `invoice.lineItems[${index}].netAmount`, 0, 100000000),
    taxRate: assertNumber(item.taxRate, `invoice.lineItems[${index}].taxRate`, 0, 100),
    grossAmount: assertNumber(item.grossAmount, `invoice.lineItems[${index}].grossAmount`, 0, 100000000),
  }));
  const invoiceId = assertOptionalString(invoice.id, "invoice.id", 64) || crypto.randomUUID();
  const invoiceDate = assertDate(invoice.invoiceDate, "invoice.invoiceDate");

  if (!invoiceDate) {
    throw new HttpError(400, "invoice.invoiceDate is required.", "invalid_payload");
  }

  if (invoice.currency !== "EUR") {
    throw new HttpError(400, "invoice.currency must be EUR.", "invalid_payload");
  }

  return {
    invoice: {
      ...invoice,
      id: invoiceId,
      vendorName: assertString(invoice.vendorName, "invoice.vendorName", 160),
      invoiceNumber: assertString(invoice.invoiceNumber, "invoice.invoiceNumber", 120),
      invoiceDate,
      dueDate: assertDate(invoice.dueDate, "invoice.dueDate", false),
      category,
      status,
      sourceType,
      netAmount: assertNumber(invoice.netAmount, "invoice.netAmount", 0, 100000000),
      taxAmount: assertNumber(invoice.taxAmount, "invoice.taxAmount", 0, 100000000),
      grossAmount: assertNumber(invoice.grossAmount, "invoice.grossAmount", 0, 100000000),
      confidence: assertNumber(invoice.confidence, "invoice.confidence", 0, 100),
      archived: Boolean(invoice.archived),
      flagged: Boolean(invoice.flagged),
      notes: assertOptionalString(invoice.notes, "invoice.notes", 2000),
      previewDataUrl: assertOptionalString(invoice.previewDataUrl, "invoice.previewDataUrl", 12_000_000),
      lineItems,
      createdAt: assertIsoDateTime(invoice.createdAt, "invoice.createdAt"),
      updatedAt: assertIsoDateTime(invoice.updatedAt, "invoice.updatedAt"),
    } satisfies InvoiceRecord,
  };
}
