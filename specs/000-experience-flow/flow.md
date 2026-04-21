# Experience Flow

## Source Screen Mapping
- `landing_public` → `/`
- `trust_pages` → `/about`, `/contact`, `/privacy`, `/login`
- `dashboard_desktop` + `dashboard_mobile` → `/dashboard`
- `scan_upload` + `scan_upload_mobile` → `/scan`
- `review_extraction_desktop` + `review_extraction_mobile` → `/review`
- `all_bills_desktop` + `all_bills_mobile` → `/bills`
- `history_archive` + `archive_mobile` → `/archive`

## Primary User Flow
1. Public visitors land on `/` and can move into `/about`, `/contact`, `/privacy`, or `/login`.
2. Finance user lands on `/dashboard` and sees monthly EUR totals, pending review count, recent invoice activity, and workspace posture.
3. User moves to `/scan` from the sidebar or CTA and uploads a PDF or image, or uses mobile camera capture.
4. `/api/extract` sends the file through Groq when keys are available. If live extraction is enabled and app auth is configured, the route requires a valid session before processing. If keys are missing or extraction fails, the app creates a safe demo draft.
5. The extracted draft is opened in `/review`, where the user edits fields, VAT rates, and line items.
6. User saves the reviewed draft either as:
   - a working record in `/bills` (`status = Draft`, `archived = false`)
   - an archived, verified record in `/archive` (`status = Verified`, `archived = true`)
7. Dashboard, bills, and archive reuse the same invoice dataset so the workflow remains traceable across screens.

## Mobile Behavior
- Navigation collapses into a bottom dock.
- Scan starts camera-first.
- Tables degrade into stacked record cards without losing category, status, or amount information.
- Secure access remains available through the `/login` route and sticky topbar action.

## Shared Functional Rules
- All displayed values are EUR.
- Review is mandatory before archive confirmation.
- Search and filters operate on the in-memory or server-managed database-backed invoice dataset exposed through `/api/invoices`.
- Archive export produces CSV from the visible filtered set.
- Public informational routes are crawlable; working routes are disallowed in `robots.txt`.

## Spec Traceability
- Dashboard metrics and insights: `specs/001-dashboard-insights/`
- Intake and upload: `specs/002-scan-and-intake/`
- Review and validation: `specs/003-extraction-review/`
- Bills and archive management: `specs/004-bills-and-archive/`
