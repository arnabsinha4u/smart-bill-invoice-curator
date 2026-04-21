# Tasks: Extraction Review

**Input**: `specs/003-extraction-review/`  
**Prerequisites**: `spec.md`, `clarifications.md`, `plan.md`

## Phase 1: Setup
- [x] T001 Create review page structure in `app/review/page.tsx`.
- [x] T002 Expose draft state controls in `components/invoice-app-provider.tsx`.

## Phase 2: Foundation
- [x] T010 Add invoice save endpoint in `app/api/invoices/route.ts`.
- [x] T011 Define draft and invoice record types in `lib/types.ts`.

## Phase 3: User Story Delivery
- [x] T020 [US1] Implement editable metadata and line-item fields in `app/review/page.tsx`.
- [x] T021 [US1] Implement total recalculation logic in `app/review/page.tsx`.
- [x] T022 [US2] Implement “save as draft” and “confirm & archive” behavior via `components/invoice-app-provider.tsx`.

## Phase 4: Validation
- [x] T090 Run `pnpm typecheck`.
- [x] T091 Run `pnpm build`.
