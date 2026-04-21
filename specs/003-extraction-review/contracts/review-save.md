# Contract: Review Save Behavior

## Input
- Source object: `DraftExtraction`
- Save mode: `draft` or `archive`

## Transformation Rules
- `draft` mode:
  - `status = Draft`
  - `archived = false`
- `archive` mode:
  - `status = Verified`
  - `archived = true`
- `sourceType = "scan"` when MIME type starts with `image/`, otherwise `"upload"`
- `flagged = true` when the draft is unmatched or carries multiple issue notes

## Output
- `InvoiceRecord` POSTed to `/api/invoices`
- Persisted `InvoiceRecord.id` and `InvoiceLineItem.id` values must be UUIDs before database write
- Server persistence targets the private `smart_bill_invoice_curator` schema
- Client-side image preview data is not persisted to the database record
- If secure database mode is enabled, the save action is blocked until the user signs in through the application session gate
- Client navigation to `/bills` or `/archive`
