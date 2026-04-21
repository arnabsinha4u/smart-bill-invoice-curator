# Feature Specification: Bills and Archive

**Feature Branch**: `004-bills-and-archive`  
**Created**: 2026-04-19  
**Status**: Draft  
**Input**: Derived from the supplied all-bills and archive desktop/mobile screens.

## User Scenarios & Testing

### User Story 1 - Manage Active Working Records (Priority: P1)
The user needs a searchable, filterable list of active invoice records so they can focus on unpaid, draft, or due-soon work.

**Why this priority**: It is the operational backlog after review but before full archival.

**Independent Test**: Open `/bills`, search by vendor, filter by category, and confirm the list updates.

**Acceptance Scenarios**:
1. **Given** active invoices exist, **When** the user searches or filters, **Then** only matching active records remain visible.
2. **Given** draft or pending items exist, **When** the bills page loads, **Then** due-soon and unpaid totals are visible.

### User Story 2 - Maintain Historical Archive (Priority: P2)
The user needs a separate archive surface for completed records, with status filters and export.

**Why this priority**: The provided archive screens treat historical records as a distinct workspace.

**Independent Test**: Open `/archive`, apply a status filter, and export the currently visible records to CSV.

## Requirements

### Functional Requirements
- **FR-001**: The system MUST separate active records (`archived = false`) from archived records (`archived = true`).
- **FR-002**: The bills page MUST support search and category filtering.
- **FR-003**: The archive page MUST support search and status filtering.
- **FR-004**: The archive page MUST export the visible filtered dataset as CSV.
- **FR-005**: Both pages MUST render amounts, dates, categories, and statuses in a mobile-friendly way.
- **FR-006**: The bills page MUST show a line-item breakdown with quantity, per-unit price, line totals, and VAT after an invoice has been scanned and reviewed.

### Key Entities
- **InvoiceRecord**: Core persisted invoice entity.
- **InvoiceLineItem**: Child rows retained with each invoice.

## Success Criteria
- **SC-001**: Users can understand which invoices are still operational versus historically complete.
- **SC-002**: Search, filters, and export all operate on the same shared record model.
