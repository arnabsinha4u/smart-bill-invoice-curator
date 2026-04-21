# Contract: `/api/invoices`

## `GET /api/invoices`

### Response
```json
{
  "source": "mock",
  "invoices": []
}
```

### Behavior
- Returns database-backed records when `DATABASE_URL` is configured.
- Returns mock records otherwise.
- When the database is configured, the route reads through a server-side Postgres connection into the private `smart_bill_invoice_curator` schema.
- When database protection is enabled and app auth is configured, the route requires a valid session cookie before returning live records.
- Responses are marked `no-store` so protected invoice data is not cached by intermediaries.

## `POST /api/invoices`

### Request
```json
{
  "invoice": {
    "id": "3c4af9b9-8f0e-4e25-b50f-a81010d89f40",
    "vendorName": "Example",
    "invoiceNumber": "EX-1001",
    "lineItems": [
      {
        "id": "7f68562e-61df-46cd-8a61-b9f2c45ff8db",
        "description": "Example line item"
      }
    ]
  }
}
```

### Behavior
- Upserts the invoice record.
- Replaces line items for the given invoice ID.
- Falls back to mock mode when `DATABASE_URL` is not configured.
- Normalizes invoice and line-item IDs to UUIDs before database write.
- Persists through server-side SQL access; direct browser-role table access is denied because the base tables live in a private schema.
- Rejects cross-origin requests, oversized payloads, and malformed invoice bodies.
- Uses application-layer rate limiting before executing a live write.
