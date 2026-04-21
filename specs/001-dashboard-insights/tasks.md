# Tasks: Dashboard Insights

**Input**: `specs/001-dashboard-insights/`  
**Prerequisites**: `spec.md`, `clarifications.md`, `plan.md`

## Phase 1: Setup
- [x] T001 Create shared dashboard layout primitives in `components/ui.tsx`.
- [x] T002 Create app chrome for desktop sidebar and mobile dock in `components/app-shell.tsx`.

## Phase 2: Foundation
- [x] T010 Build shared invoice state loading in `components/invoice-app-provider.tsx`.
- [x] T011 Define invoice types and mock dataset in `lib/types.ts` and `lib/mock-data.ts`.

## Phase 3: User Story Delivery
- [x] T020 [US1] Implement dashboard totals and insight cards in `app/dashboard/page.tsx`.
- [x] T021 [US2] Implement recent activity list with status chips in `app/dashboard/page.tsx`.

## Phase 4: Validation
- [x] T090 Run `pnpm typecheck`.
- [x] T091 Run `pnpm build`.
