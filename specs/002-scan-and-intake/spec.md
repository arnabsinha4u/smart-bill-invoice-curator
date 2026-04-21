# Feature Specification: Scan and Intake

**Feature Branch**: `002-scan-and-intake`  
**Created**: 2026-04-19  
**Status**: Draft  
**Input**: Derived from the supplied upload/scan desktop and mobile screens.

## User Scenarios & Testing

### User Story 1 - Capture a Bill from Camera or File (Priority: P1)
The user needs a single intake surface that supports mobile camera capture and desktop file upload without changing the rest of the workflow.

**Why this priority**: Intake is the start of the core product journey.

**Independent Test**: Open `/scan`, choose an image or PDF, and verify the app transitions into `/review`.

**Acceptance Scenarios**:
1. **Given** the user is on a phone, **When** they tap “Take a photo”, **Then** the camera-capable input opens.
2. **Given** the user is on desktop, **When** they browse for a PDF or image, **Then** the app begins extraction and routes to review when complete.

### User Story 2 - Understand Intake State (Priority: P2)
The user needs preview, processing, and recent-scan feedback while the file is being prepared for review.

**Why this priority**: The provided screens show intake as a guided workspace, not just a plain file input.

**Independent Test**: Select an image and verify selected filename, preview, processing indicator, and recent scans all render.

## Requirements

### Functional Requirements
- **FR-001**: The system MUST support image capture/upload and PDF upload from `/scan`.
- **FR-002**: The system MUST call the extraction API with `fileName`, `mimeType`, and `dataUrl`.
- **FR-003**: The system MUST persist the resulting draft locally so `/review` can open immediately after extraction.
- **FR-004**: The system MUST show recent scan activity sourced from the shared invoice dataset.
- **FR-005**: The extraction step MUST preserve quantity and unit-price detail when the invoice lists repeated items.
- **FR-006**: The extraction step MUST use invoice-level VAT summaries when line-level VAT is not explicitly listed.

### Key Entities
- **DraftExtraction**: In-progress invoice extraction awaiting human review.
- **UploadRequest**: Browser-generated payload containing file metadata and a data URL.

## Success Criteria
- **SC-001**: A user can start the invoice flow from mobile or desktop using the same route.
- **SC-002**: Extraction failures degrade safely into a draft instead of leaving the user on a dead-end error state.
