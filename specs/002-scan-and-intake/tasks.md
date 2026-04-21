# Tasks: Scan and Intake

**Input**: `specs/002-scan-and-intake/`  
**Prerequisites**: `spec.md`, `clarifications.md`, `plan.md`

## Phase 1: Setup
- [x] T001 Create the scan page skeleton in `app/scan/page.tsx`.
- [x] T002 Add shared draft state plumbing in `components/invoice-app-provider.tsx`.

## Phase 2: Foundation
- [x] T010 Build `POST /api/extract` in `app/api/extract/route.ts`.
- [x] T011 Implement Groq and demo extraction logic in `lib/groq.ts` and `lib/demo-extraction.ts`.

## Phase 3: User Story Delivery
- [x] T020 [US1] Implement file selection, camera capture, and router hand-off in `app/scan/page.tsx`.
- [x] T021 [US2] Implement preview, recent scan history, and processing/error states in `app/scan/page.tsx`.

## Phase 4: Validation
- [x] T090 Run `pnpm typecheck`.
- [x] T091 Run `pnpm build`.
