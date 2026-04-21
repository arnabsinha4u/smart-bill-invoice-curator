# Data Model: Draft Extraction

## DraftExtraction
- `id`: transient draft identifier
- `fileName`: original uploaded filename
- `mimeType`: MIME type of the uploaded source
- `previewDataUrl?`: image preview when available
- `source`: `groq-vision`, `groq-text`, or `demo`
- `confidence`: extraction confidence percentage
- `vendorName`
- `invoiceNumber`
- `invoiceDate`
- `dueDate?`
- `category`
- `currency`: always `EUR`
- `notes?`
- `issues[]`: reviewer-facing caveats
- `lineItems[]`: editable line item rows
- `totalNet`
- `totalTax`
- `totalGross`
- `matched`: whether the extractor believes a supplier match exists

## Transition Rule
`DraftExtraction` becomes `InvoiceRecord` only after the reviewer chooses draft-save or archive-confirm actions.

## InvoiceLineItem
- `description`
- `quantity`
- `unitNetAmount`
- `netAmount`
- `taxRate`
- `grossAmount`
