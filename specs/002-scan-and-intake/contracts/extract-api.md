# Contract: `POST /api/extract`

## Request Body
```json
{
  "fileName": "INV-2026-0812.pdf",
  "mimeType": "application/pdf",
  "dataUrl": "data:application/pdf;base64,..."
}
```

## Access Rules
- `POST /api/extract` only accepts same-origin requests.
- Request bodies are capped to the configured max payload size.
- The route is rate-limited per client address.
- When `GROQ_API_KEY` is present and application authentication is configured, the route requires a valid session cookie before running live extraction.

## Response Body
```json
{
  "draft": {
    "id": "draft-123",
    "fileName": "INV-2026-0812.pdf",
    "mimeType": "application/pdf",
    "source": "groq-text",
    "confidence": 94,
    "vendorName": "Studio Mercer",
    "invoiceNumber": "SM-2614",
    "invoiceDate": "2026-04-14",
    "category": "Professional Services",
    "currency": "EUR",
    "lineItems": [
      {
        "description": "Workshop day",
        "quantity": 2,
        "unitNetAmount": 600,
        "netAmount": 1200,
        "taxRate": 21,
        "grossAmount": 1452
      }
    ],
    "totalNet": 0,
    "totalTax": 0,
    "totalGross": 0,
    "issues": []
  }
}
```

## Fallback Rules
- Missing `GROQ_API_KEY` returns a demo draft.
- Empty PDF text returns a demo draft with an extra issue note.
- Image extraction failures return a demo draft while preserving image preview when available.
- Invoice-level VAT sections are used to back-fill line-item VAT when per-item VAT is missing.
- Invalid request origin, oversized payloads, or missing auth return structured error responses instead of running extraction.
