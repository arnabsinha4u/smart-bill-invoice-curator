# Implementation Plan: Extraction Review

**Branch**: `003-extraction-review` | **Date**: 2026-04-19

## Summary
Implement a review route that hydrates from the shared draft state, exposes editable invoice fields and line items, recalculates totals live, and commits the finished invoice into the shared dataset through `/api/invoices`.

## Technical Context
- **Language/Version**: TypeScript, React 19.2, Next.js 16.2
- **Primary Dependencies**: React state, Next router
- **Storage**: Client draft state plus optional server-managed private-schema Postgres persistence on save
- **Testing**: `pnpm typecheck`, `pnpm build`
- **Target Platform**: Responsive web route with editable form layout
- **Project Type**: Client-side review workspace

## Constitution Check
- [x] Preserves EUR normalization
- [x] Keeps extraction human-reviewed
- [x] Avoids unnecessary dependencies
- [x] Updates the relevant spec artifacts

## File Plan
- `app/review/page.tsx`
- `components/invoice-app-provider.tsx`
- `app/api/invoices/route.ts`
- `lib/types.ts`
- `app/globals.css`

## Implementation Notes
- Totals are recalculated from line items after every relevant edit.
- Save actions are wrapped in transitions for cleaner client UX.
- Review stays visually split into preview and form to reflect the supplied screens.
- Persisted invoice IDs and line-item IDs are normalized to UUIDs before POSTing to `/api/invoices`.
- `/api/invoices` persists through direct SQL into the `smart_bill_invoice_curator` schema, not through browser-exposed table APIs.
