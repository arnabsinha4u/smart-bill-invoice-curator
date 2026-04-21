# Feature Specification: Dashboard Insights

**Feature Branch**: `001-dashboard-insights`  
**Created**: 2026-04-19  
**Status**: Draft  
**Input**: Derived from the supplied dashboard desktop and mobile screens.

## User Scenarios & Testing

### User Story 1 - See Monthly Financial Pulse (Priority: P1)
A finance manager needs the dashboard to immediately communicate current month gross, net, VAT, and review debt without opening a secondary screen.

**Why this priority**: The dashboard is the landing surface and must create orientation within seconds.

**Independent Test**: Open `/dashboard` and confirm monthly totals, pending count, and flagged count render without using any other route.

**Acceptance Scenarios**:
1. **Given** invoice records exist, **When** the user opens `/dashboard`, **Then** current month EUR totals are visible in KPI cards.
2. **Given** draft or pending invoices exist, **When** the page loads, **Then** review debt is called out in a clearly visible insight surface.

### User Story 2 - Review Recent Activity (Priority: P2)
The user needs a compact recent-activity list so they can jump from top-level metrics into the latest invoice work.

**Why this priority**: The provided screens rely on recency as the bridge between overview and operational work.

**Independent Test**: Confirm the recent list shows the newest invoices with vendor name, amount, and status chip.

## Requirements

### Functional Requirements
- **FR-001**: The system MUST show gross, net, and VAT totals for the current month in EUR.
- **FR-002**: The system MUST show recent invoice activity ordered by invoice date descending.
- **FR-003**: The system MUST surface pending and flagged counts derived from the shared invoice dataset.
- **FR-004**: The dashboard MUST provide direct navigation to scan, review, bills, and archive.

### Key Entities
- **InvoiceRecord**: Shared invoice entity used to compute dashboard metrics and recent activity rows.
- **DashboardInsight**: Derived presentation object composed from the invoice dataset.

## Success Criteria
- **SC-001**: A user can understand monthly load and review debt from the first viewport on both mobile and desktop.
- **SC-002**: The dashboard renders entirely from the shared invoice dataset with no duplicate hard-coded state logic.
