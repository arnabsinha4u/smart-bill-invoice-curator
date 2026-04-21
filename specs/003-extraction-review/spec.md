# Feature Specification: Extraction Review

**Feature Branch**: `003-extraction-review`  
**Created**: 2026-04-19  
**Status**: Draft  
**Input**: Derived from the supplied extraction review desktop and mobile screens.

## User Scenarios & Testing

### User Story 1 - Correct Extracted Invoice Data (Priority: P1)
The finance reviewer needs to inspect and correct extracted supplier, date, category, VAT, and line-item data before any invoice enters the working ledger.

**Why this priority**: Human review is the trust boundary for the extraction workflow.

**Independent Test**: Open `/review` with a draft and verify fields and line items are editable and totals recalculate.

**Acceptance Scenarios**:
1. **Given** a draft extraction exists, **When** the reviewer edits a line item or VAT rate, **Then** net, VAT, and gross totals update accordingly.
2. **Given** the reviewer changes vendor or invoice metadata, **When** they remain on the page, **Then** the working draft reflects the new values immediately.

### User Story 2 - Commit the Reviewed Result (Priority: P2)
The reviewer needs two clear exits: keep the invoice as a draft in bills, or confirm it into archive as verified.

**Why this priority**: The supplied screens show a deliberate choice between saving work-in-progress and completing the workflow.

**Independent Test**: Save once as draft and once as archive, then verify the destination route and record status.

## Requirements

### Functional Requirements
- **FR-001**: The system MUST display the current draft extraction in `/review`.
- **FR-002**: The system MUST allow editing invoice metadata and line items.
- **FR-003**: The system MUST recalculate totals when editable financial values change.
- **FR-004**: The system MUST support “save as draft” and “confirm & archive” actions.
- **FR-005**: The system MUST preserve preview and issue notes from the extraction step where available.
- **FR-006**: Reviewers MUST be able to edit line item quantity, unit net amount, and VAT rate and see recalculated totals immediately.

### Key Entities
- **DraftExtraction**: Human-editable draft awaiting commit.
- **InvoiceRecord**: Ledger-ready record produced from the reviewed draft.

## Success Criteria
- **SC-001**: Review remains the single place where extracted data becomes trustworthy enough for storage.
- **SC-002**: Saving as draft versus archive changes invoice status and destination behavior without duplicating data entry.
