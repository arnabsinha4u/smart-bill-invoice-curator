# Implementation Plan: Scan and Intake

**Branch**: `002-scan-and-intake` | **Date**: 2026-04-19

## Summary
Build an intake route that accepts camera captures and uploaded files, converts the selection to a browser-side data URL, calls `/api/extract`, and forwards the resulting draft into review state.

## Technical Context
- **Language/Version**: TypeScript, React 19.2, Next.js 16.2
- **Primary Dependencies**: Browser FileReader API, Next route handlers
- **Storage**: Local client draft state with optional server-managed private-schema Postgres persistence only after confirmation
- **Testing**: `pnpm typecheck`, `pnpm build`
- **Target Platform**: Responsive web app, mobile-first for camera usage
- **Project Type**: Client route plus server extraction endpoint

## Constitution Check
- [x] Preserves EUR normalization
- [x] Keeps extraction human-reviewed
- [x] Avoids unnecessary dependencies
- [x] Updates the relevant spec artifacts

## File Plan
- `app/scan/page.tsx`
- `app/api/extract/route.ts`
- `lib/groq.ts`
- `components/invoice-app-provider.tsx`
- `app/globals.css`

## Implementation Notes
- Preview is image-only; PDFs intentionally skip preview to keep the stack small.
- The provider holds the latest draft to bridge `/scan` and `/review`.
- Demo fallback is treated as a deliberate resilience feature, not a hidden error case.
