# Implementation Plan: Dashboard Insights

**Branch**: `001-dashboard-insights` | **Date**: 2026-04-19

## Summary
Implement a responsive dashboard page that reuses shared invoice state to show current month totals, recent activity, and lightweight operational insights based on the supplied overview screens.

## Technical Context
- **Language/Version**: TypeScript, React 19.2, Next.js 16.2
- **Primary Dependencies**: React, Next.js App Router
- **Storage**: Shared client provider backed by mock data or server-managed private-schema Postgres access through `/api/invoices`
- **Testing**: `pnpm typecheck`, `pnpm build`
- **Target Platform**: Vercel-hosted responsive web app
- **Project Type**: Client route using shared shell and UI components

## Constitution Check
- [x] Preserves EUR normalization
- [x] Keeps extraction human-reviewed by linking into `/review`
- [x] Avoids unnecessary dependencies
- [x] Lives inside the feature-spec structure

## File Plan
- `app/dashboard/page.tsx`
- `components/ui.tsx`
- `components/app-shell.tsx`
- `components/invoice-app-provider.tsx`
- `app/globals.css`

## Implementation Notes
- Dashboard calculations are intentionally local because the dataset is small.
- Hero, metrics, and recent activity reuse shared layout primitives.
- No chart package is used; insight blocks remain text-first to keep the stack simple.
