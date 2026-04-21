import { InvoiceRecord } from "@/lib/types";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function ensureUuid(value: string | undefined) {
  return value && UUID_PATTERN.test(value) ? value : crypto.randomUUID();
}

export function ensurePersistableInvoiceRecord(invoice: InvoiceRecord): InvoiceRecord {
  return {
    ...invoice,
    id: ensureUuid(invoice.id),
    lineItems: invoice.lineItems.map((item) => ({
      ...item,
      id: ensureUuid(item.id),
    })),
  };
}
