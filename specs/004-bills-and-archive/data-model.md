# Data Model: Invoice Persistence

## InvoiceRecord
- `id`
- `vendorName`
- `invoiceNumber`
- `invoiceDate`
- `dueDate?`
- `category`
- `status`
- `currency = EUR`
- `netAmount`
- `taxAmount`
- `grossAmount`
- `confidence`
- `sourceType`
- `archived`
- `flagged`
- `notes?`
- `lineItems[]`
- `createdAt`
- `updatedAt`

## InvoiceLineItem
- `id`
- `description`
- `quantity`
- `unitNetAmount`
- `netAmount`
- `taxRate`
- `grossAmount`

## Storage Strategy
- Demo mode: mock dataset plus client-local updates
- Persisted mode: `smart_bill_invoice_curator.invoice_records` and `smart_bill_invoice_curator.invoice_line_items`
- Persisted invoice and line-item IDs use UUID primary keys
- Direct browser access is blocked by keeping base tables in a private schema; persistence flows through the server API only
- Document preview blobs stay transient in the browser review flow and are excluded from persisted invoice rows
- Live database access can be gated behind an app-level signed session cookie
