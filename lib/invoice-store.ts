import "server-only";

import { DATABASE_SCHEMA, getDatabase, isDatabaseConfigured } from "@/lib/database";
import { buildLineItem, normalizeInvoiceRecord } from "@/lib/line-items";
import { mockInvoices } from "@/lib/mock-data";
import { InvoiceApiResponse, InvoiceLineItem, InvoiceRecord } from "@/lib/types";

const INVOICE_TABLE = `"${DATABASE_SCHEMA}"."invoice_records"`;
const LINE_ITEM_TABLE = `"${DATABASE_SCHEMA}"."invoice_line_items"`;

interface InvoiceRow {
  id: string;
  vendor_name: string;
  invoice_number: string;
  invoice_date: string;
  due_date: string | null;
  category: InvoiceRecord["category"];
  status: InvoiceRecord["status"];
  currency: "EUR";
  net_amount: number | string;
  tax_amount: number | string;
  gross_amount: number | string;
  confidence: number | string;
  source_type: InvoiceRecord["sourceType"];
  archived: boolean;
  flagged: boolean;
  notes: string | null;
  preview_data_url: string | null;
  created_at: string;
  updated_at: string;
}

interface LineItemRow {
  id: string;
  invoice_id: string;
  position: number;
  description: string;
  quantity: number | string | null;
  unit_net_amount: number | string | null;
  net_amount: number | string;
  tax_rate: number | string;
  gross_amount: number | string;
}

function mapLineItemRow(row: LineItemRow): InvoiceLineItem {
  return buildLineItem({
    id: row.id,
    description: row.description,
    quantity: row.quantity || 1,
    unitNetAmount: row.unit_net_amount || undefined,
    netAmount: Number(row.net_amount),
    taxRate: Number(row.tax_rate),
    grossAmount: Number(row.gross_amount),
  });
}

function mapInvoiceRow(row: InvoiceRow, lineItems: InvoiceLineItem[]): InvoiceRecord {
  return normalizeInvoiceRecord({
    id: row.id,
    vendorName: row.vendor_name,
    invoiceNumber: row.invoice_number,
    invoiceDate: row.invoice_date,
    dueDate: row.due_date || undefined,
    category: row.category,
    status: row.status,
    currency: "EUR",
    netAmount: Number(row.net_amount),
    taxAmount: Number(row.tax_amount),
    grossAmount: Number(row.gross_amount),
    confidence: Number(row.confidence),
    sourceType: row.source_type,
    archived: row.archived,
    flagged: row.flagged,
    notes: row.notes || undefined,
    previewDataUrl: row.preview_data_url || undefined,
    lineItems,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
}

function toInvoiceRow(invoice: InvoiceRecord): InvoiceRow {
  return {
    id: invoice.id,
    vendor_name: invoice.vendorName,
    invoice_number: invoice.invoiceNumber,
    invoice_date: invoice.invoiceDate,
    due_date: invoice.dueDate || null,
    category: invoice.category,
    status: invoice.status,
    currency: invoice.currency,
    net_amount: invoice.netAmount,
    tax_amount: invoice.taxAmount,
    gross_amount: invoice.grossAmount,
    confidence: invoice.confidence,
    source_type: invoice.sourceType,
    archived: invoice.archived,
    flagged: invoice.flagged,
    notes: invoice.notes || null,
    preview_data_url: invoice.previewDataUrl || null,
    created_at: invoice.createdAt,
    updated_at: invoice.updatedAt,
  };
}

function toLineItemRows(invoice: InvoiceRecord): LineItemRow[] {
  return invoice.lineItems.map((item, index) => ({
    id: item.id,
    invoice_id: invoice.id,
    position: index,
    description: item.description,
    quantity: item.quantity,
    unit_net_amount: item.unitNetAmount,
    net_amount: item.netAmount,
    tax_rate: item.taxRate,
    gross_amount: item.grossAmount,
  }));
}

export async function listInvoices(): Promise<InvoiceApiResponse> {
  if (!isDatabaseConfigured()) {
    return {
      source: "mock",
      invoices: mockInvoices,
    };
  }

  const database = getDatabase();

  if (!database) {
    return {
      source: "mock",
      invoices: mockInvoices,
    };
  }

  try {
    const invoiceRows = await database.unsafe<InvoiceRow[]>(
      `
        select
          id::text,
          vendor_name,
          invoice_number,
          invoice_date::text,
          due_date::text,
          category,
          status,
          currency,
          net_amount::text,
          tax_amount::text,
          gross_amount::text,
          confidence::text,
          source_type,
          archived,
          flagged,
          notes,
          preview_data_url,
          created_at::text,
          updated_at::text
        from ${INVOICE_TABLE}
        order by invoice_date desc
      `
    );

    const ids = invoiceRows.map((row) => row.id);
    const lineItemRows = ids.length
      ? await database.unsafe<LineItemRow[]>(
          `
            select
              id::text,
              invoice_id::text,
              position,
              description,
              quantity::text,
              unit_net_amount::text,
              net_amount::text,
              tax_rate::text,
              gross_amount::text
            from ${LINE_ITEM_TABLE}
            where invoice_id = any($1::uuid[])
            order by invoice_id, position asc
          `,
          [ids]
        )
      : [];

    const byInvoice = new Map<string, InvoiceLineItem[]>();

    for (const row of lineItemRows) {
      const existing = byInvoice.get(row.invoice_id) || [];
      existing.push(mapLineItemRow(row));
      byInvoice.set(row.invoice_id, existing);
    }

    return {
      source: "database",
      invoices: invoiceRows.map((row) => mapInvoiceRow(row, byInvoice.get(row.id) || [])),
    };
  } catch {
    return {
      source: "mock",
      invoices: mockInvoices,
    };
  }
}

export async function saveInvoice(invoice: InvoiceRecord) {
  if (!isDatabaseConfigured()) {
    return {
      source: "mock" as const,
      invoice,
    };
  }

  const database = getDatabase();

  if (!database) {
    return {
      source: "mock" as const,
      invoice,
    };
  }

  const invoiceRow = toInvoiceRow(invoice);
  const rows = toLineItemRows(invoice);

  await database.begin(async (transaction) => {
    await transaction.unsafe(
      `
        insert into ${INVOICE_TABLE} (
          id,
          vendor_name,
          invoice_number,
          invoice_date,
          due_date,
          category,
          status,
          currency,
          net_amount,
          tax_amount,
          gross_amount,
          confidence,
          source_type,
          archived,
          flagged,
          notes,
          preview_data_url,
          created_at,
          updated_at
        )
        values (
          $1::uuid,
          $2,
          $3,
          $4::date,
          $5::date,
          $6,
          $7,
          $8,
          $9::numeric,
          $10::numeric,
          $11::numeric,
          $12::numeric,
          $13,
          $14::boolean,
          $15::boolean,
          $16,
          $17,
          $18::timestamptz,
          $19::timestamptz
        )
        on conflict (id) do update
        set
          vendor_name = excluded.vendor_name,
          invoice_number = excluded.invoice_number,
          invoice_date = excluded.invoice_date,
          due_date = excluded.due_date,
          category = excluded.category,
          status = excluded.status,
          currency = excluded.currency,
          net_amount = excluded.net_amount,
          tax_amount = excluded.tax_amount,
          gross_amount = excluded.gross_amount,
          confidence = excluded.confidence,
          source_type = excluded.source_type,
          archived = excluded.archived,
          flagged = excluded.flagged,
          notes = excluded.notes,
          preview_data_url = excluded.preview_data_url,
          updated_at = excluded.updated_at
      `,
      [
        invoiceRow.id,
        invoiceRow.vendor_name,
        invoiceRow.invoice_number,
        invoiceRow.invoice_date,
        invoiceRow.due_date,
        invoiceRow.category,
        invoiceRow.status,
        invoiceRow.currency,
        invoiceRow.net_amount,
        invoiceRow.tax_amount,
        invoiceRow.gross_amount,
        invoiceRow.confidence,
        invoiceRow.source_type,
        invoiceRow.archived,
        invoiceRow.flagged,
        invoiceRow.notes,
        invoiceRow.preview_data_url,
        invoiceRow.created_at,
        invoiceRow.updated_at,
      ]
    );

    await transaction.unsafe(`delete from ${LINE_ITEM_TABLE} where invoice_id = $1::uuid`, [
      invoice.id,
    ]);

    for (const row of rows) {
      await transaction.unsafe(
        `
          insert into ${LINE_ITEM_TABLE} (
            id,
            invoice_id,
            position,
            description,
            quantity,
            unit_net_amount,
            net_amount,
            tax_rate,
            gross_amount
          )
          values (
            $1::uuid,
            $2::uuid,
            $3::integer,
            $4,
            $5::numeric,
            $6::numeric,
            $7::numeric,
            $8::numeric,
            $9::numeric
          )
        `,
        [
          row.id,
          row.invoice_id,
          row.position,
          row.description,
          row.quantity,
          row.unit_net_amount,
          row.net_amount,
          row.tax_rate,
          row.gross_amount,
        ]
      );
    }
  });

  return {
    source: "database" as const,
    invoice,
  };
}
