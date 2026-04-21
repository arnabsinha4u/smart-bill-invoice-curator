# Contract: Dashboard View Model

## Inputs
- Shared `InvoiceRecord[]` from `components/invoice-app-provider.tsx`

## Derived Outputs
- `grossTotal`: current month sum of `grossAmount`
- `netTotal`: current month sum of `netAmount`
- `taxTotal`: current month sum of `taxAmount`
- `pendingCount`: active invoices where status is not `Verified`
- `flaggedCount`: active invoices where `flagged = true`
- `recentInvoices`: most recent four invoices sorted by `invoiceDate desc`

## UI Guarantees
- All displayed totals use `formatCurrency()` and therefore always render in EUR.
- Recent rows always include vendor, invoice reference, amount, and status.
