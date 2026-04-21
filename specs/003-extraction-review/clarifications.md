# Clarifications: Extraction Review

- “Confirm & archive” saves the invoice with `status = Verified` and `archived = true`.
- “Save as draft” saves the invoice with `status = Draft` and `archived = false`.
- If no live draft exists, the route may fall back to a sample draft so the screen remains explorable in demo mode.
- The review screen is client-side because it depends on in-progress local state and optimistic editing.
