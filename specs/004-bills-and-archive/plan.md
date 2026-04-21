# Implementation Plan: Bills and Archive

**Branch**: `004-bills-and-archive` | **Date**: 2026-04-19

## Summary
Build two responsive management routes over the shared invoice dataset: one for active bills and one for historical archive records, including local search/filtering and archive CSV export.

## Technical Context
- **Language/Version**: TypeScript, React 19.2, Next.js 16.2
- **Primary Dependencies**: React deferred value, shared client provider
- **Storage**: Shared invoice state with optional server-managed private-schema Postgres backing through `/api/invoices`
- **Testing**: `pnpm typecheck`, `pnpm build`
- **Target Platform**: Responsive web app on Vercel
- **Project Type**: Client-rendered listing routes

## Constitution Check
- [x] Preserves EUR normalization
- [x] Keeps extraction human-reviewed upstream
- [x] Avoids unnecessary dependencies
- [x] Updates the relevant spec artifacts

## File Plan
- `app/bills/page.tsx`
- `app/archive/page.tsx`
- `components/invoice-app-provider.tsx`
- `app/api/invoices/route.ts`
- `lib/invoice-store.ts`
- `app/globals.css`

## Implementation Notes
- Search uses `useDeferredValue()` to keep typing responsive.
- Archive export is performed in-browser from the currently filtered rows.
- Database persistence stays server-side only; the client never needs direct database credentials.
- Base tables live in the private `smart_bill_invoice_curator` schema, and the server uses a Postgres connection string instead of browser-facing Supabase table access.
