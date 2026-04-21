# Tasks: Bills and Archive

**Input**: `specs/004-bills-and-archive/`  
**Prerequisites**: `spec.md`, `clarifications.md`, `plan.md`

## Phase 1: Setup
- [x] T001 Create active bills route in `app/bills/page.tsx`.
- [x] T002 Create archive route in `app/archive/page.tsx`.

## Phase 2: Foundation
- [x] T010 Build invoice listing and persistence helpers in `lib/invoice-store.ts`.
- [x] T011 Expose invoice state and refresh behavior in `components/invoice-app-provider.tsx`.

## Phase 3: User Story Delivery
- [x] T020 [US1] Implement active-record search, category filters, and KPIs in `app/bills/page.tsx`.
- [x] T021 [US2] Implement archive search, status filters, and CSV export in `app/archive/page.tsx`.

## Phase 4: Validation
- [x] T090 Run `pnpm typecheck`.
- [x] T091 Run `pnpm build`.
